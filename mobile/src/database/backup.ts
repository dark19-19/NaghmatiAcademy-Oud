// expo-file-system types may be missing in some environments — ignore to avoid build-time type errors
// @ts-ignore
// Use the legacy FileSystem API to avoid deprecation runtime errors in some Expo SDK versions
// @ts-ignore
import * as FileSystem from "expo-file-system/legacy";
// @ts-ignore
import * as FileSystemStandard from "expo-file-system";
import { DB_NAME } from "./database";

const BASE_DIR = FileSystem?.documentDirectory ?? "";
const SQLITE_DIR_LOCAL = BASE_DIR ? `${BASE_DIR}SQLite/` : "";
const DB_PATH_LOCAL = SQLITE_DIR_LOCAL
  ? `${SQLITE_DIR_LOCAL}${DB_NAME}`
  : DB_NAME;
const BACKUP_DIR = BASE_DIR ? `${BASE_DIR}Academy Oud/` : "";

export async function ensureDirs() {
  if (!BASE_DIR) {
    console.log(
      "ensureDirs: FileSystem.documentDirectory is not available in this environment",
    );
    return false;
  }
  try {
    const sqliteInfo = await FileSystem.getInfoAsync(SQLITE_DIR_LOCAL);
    if (!sqliteInfo.exists) {
      await FileSystem.makeDirectoryAsync(SQLITE_DIR_LOCAL, {
        intermediates: true,
      });
    }

    const backupInfo = await FileSystem.getInfoAsync(BACKUP_DIR);
    if (!backupInfo.exists) {
      await FileSystem.makeDirectoryAsync(BACKUP_DIR, { intermediates: true });
    }
  } catch (err) {
    // ignore
    console.log("ensureDirs error", err);
  }
  return true;
}

export async function exportDatabase(name?: string) {
  const ok = await ensureDirs();
  if (!ok) {
    return {
      success: false,
      error:
        "FileSystem.documentDirectory is not available in this environment",
    };
  }
  const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
  const filename = name || `academy-backup-${timestamp}.db`;
  const dest = `${BACKUP_DIR}${filename}`;

  try {
    const srcInfo = await FileSystem.getInfoAsync(DB_PATH_LOCAL);
    if (!srcInfo.exists) {
      throw new Error("Database file not found: " + DB_PATH_LOCAL);
    }

    await FileSystem.copyAsync({
      from: DB_PATH_LOCAL,
      to: dest,
    });

    return { success: true, uri: dest };
  } catch (err: any) {
    console.log("exportDatabase error", err);
    return { success: false, error: err.message || err };
  }
}

export async function exportDatabaseToExternalDirectory(name?: string) {
  const ok = await ensureDirs();
  if (!ok) {
    return {
      success: false,
      error:
        "FileSystem.documentDirectory is not available in this environment",
    };
  }

  // @ts-ignore
  const saf = FileSystemStandard.StorageAccessFramework;
  if (!saf || !saf.requestDirectoryPermissionsAsync) {
    return {
      success: false,
      error: "Storage access framework is not supported on this platform",
    };
  }

  try {
    const permission = await saf.requestDirectoryPermissionsAsync();
    if (!permission.granted) {
      return {
        success: false,
        error: "Permission denied to access the selected folder",
      };
    }

    const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
    const filename = name || `academy-backup-${timestamp}.db`;
    const defaultFolderName = "Academy Oud";

    let targetDirectoryUri = permission.directoryUri;
    try {
      // Create the default folder inside the chosen directory.
      targetDirectoryUri = await saf.createDirectoryAsync(
        permission.directoryUri,
        defaultFolderName,
      );
    } catch (err) {
      console.log("createDirectoryAsync error", err);
    }

    const destUri = await saf.createFileAsync(
      targetDirectoryUri,
      filename,
      "application/octet-stream",
    );

    const srcInfo = await FileSystem.getInfoAsync(DB_PATH_LOCAL);
    if (!srcInfo.exists) {
      throw new Error("Database file not found: " + DB_PATH_LOCAL);
    }

    await FileSystem.copyAsync({
      from: DB_PATH_LOCAL,
      to: destUri,
    });

    return { success: true, uri: destUri };
  } catch (err: any) {
    console.log("exportDatabaseToExternalDirectory error", err);
    return { success: false, error: err.message || err };
  }
}

export async function listBackups() {
  const ok = await ensureDirs();
  if (!ok) return [];

  try {
    const items: string[] = await FileSystem.readDirectoryAsync(BACKUP_DIR);
    return items.map((n: string) => `${BACKUP_DIR}${n}`);
  } catch (err) {
    return [];
  }
}

export async function importDatabase(backupUri: string) {
  const ok = await ensureDirs();
  if (!ok) {
    return {
      success: false,
      error:
        "FileSystem.documentDirectory is not available in this environment",
    };
  }

  try {
    const backupInfo = await FileSystem.getInfoAsync(backupUri);
    if (!backupInfo.exists) {
      throw new Error("Backup not found: " + backupUri);
    }

    // Overwrite existing DB file
    const destInfo = await FileSystem.getInfoAsync(DB_PATH_LOCAL);
    if (destInfo.exists) {
      await FileSystem.deleteAsync(DB_PATH_LOCAL, { idempotent: true });
    }

    await FileSystem.copyAsync({ from: backupUri, to: DB_PATH_LOCAL });

    return { success: true, uri: DB_PATH_LOCAL };
  } catch (err: any) {
    console.log("importDatabase error", err);
    return { success: false, error: err.message || err };
  }
}

export async function deleteBackup(backupUri: string) {
  try {
    await FileSystem.deleteAsync(backupUri, { idempotent: true });
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || err };
  }
}

export default {
  ensureDirs,
  exportDatabase,
  exportDatabaseToExternalDirectory,
  importDatabase,
  listBackups,
  deleteBackup,
};
