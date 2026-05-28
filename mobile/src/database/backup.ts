// expo-file-system types may be missing in some environments — ignore to avoid build-time type errors
// @ts-ignore
// Use the legacy FileSystem API to avoid deprecation runtime errors in some Expo SDK versions
// @ts-ignore
import * as FileSystem from "expo-file-system/legacy";
// @ts-ignore
import { DB_NAME } from "./database";
import { closeDatabase, reopenDatabase } from "./database";
import AsyncStorage from "@react-native-async-storage/async-storage";

const BACKUP_FOLDER_KEY = "backup-folder-uri";
const BASE_DIR = FileSystem?.documentDirectory ?? "";
const SQLITE_DIR_LOCAL = BASE_DIR ? `${BASE_DIR}SQLite/` : "";
const DB_PATH_LOCAL = SQLITE_DIR_LOCAL
  ? `${SQLITE_DIR_LOCAL}${DB_NAME}`
  : DB_NAME;
const BACKUP_DIR = BASE_DIR ? `${BASE_DIR}Oud-Backup/` : "";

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

export async function exportDatabase() {
  try {
    const directoryUri =
      await getBackupDirectoryUri();

    const timestamp = new Date()
      .toISOString()
      .replace(/[:.]/g, "-");

    const filename =
      `academy-backup-${timestamp}.db`;

    const fileUri =
      await FileSystem
        .StorageAccessFramework
        .createFileAsync(
          directoryUri,
          filename,
          "application/octet-stream"
        );

    const base64 = await FileSystem.readAsStringAsync(
  DB_PATH_LOCAL,
  {
    encoding: FileSystem.EncodingType.Base64,
  }
);

await FileSystem.StorageAccessFramework.writeAsStringAsync(
  fileUri,
  base64,
  {
    encoding: FileSystem.EncodingType.Base64,
  }
);

    return {
      success: true,
      uri: fileUri,
    };
  } catch (err: any) {
    console.log(err);

    return {
      success: false,
      error: err.message || err,
    };
  }
}

export async function exportDatabaseManual() {
  try {
    const permission =
      await FileSystem
        .StorageAccessFramework
        .requestDirectoryPermissionsAsync();

    if (!permission.granted) {
      throw new Error("Permission denied");
    }

    const timestamp =
      new Date()
        .toISOString()
        .replace(/[:.]/g, "-");

    const filename =
      `academy-backup-${timestamp}.db`;

    const fileUri =
      await FileSystem
        .StorageAccessFramework
        .createFileAsync(
          permission.directoryUri,
          filename,
          "application/octet-stream"
        );

    // 🔥 READ DB AS BASE64
    const base64 =
      await FileSystem.readAsStringAsync(
        DB_PATH_LOCAL,
        {
          encoding:
            FileSystem.EncodingType.Base64,
        }
      );

    // 🔥 WRITE TO NEW FILE
    await FileSystem.writeAsStringAsync(
      fileUri,
      base64,
      {
        encoding:
          FileSystem.EncodingType.Base64,
      }
    );

    return {
      success: true,
      uri: fileUri,
    };
  } catch (err: any) {
    console.log(err);

    return {
      success: false,
      error: err.message || err,
    };
  }
}

export async function exportDatabaseToPublicFolder(name?: string) {
  const ok = await ensureDirs();
  if (!ok) {
    return {
      success: false,
      error:
        "FileSystem.documentDirectory is not available in this environment",
    };
  }

  // @ts-ignore
  const saf = FileSystem.StorageAccessFramework;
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
    const defaultFolderName = "Oud-Backup";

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

function normalizeUri(
  input: any
): string {
  if (typeof input === "string") return input;

  if (input?.assets?.[0]?.uri) return input.assets[0].uri;

  if (input?.uri) return input.uri;

  if (input?.fileCopyUri) return input.fileCopyUri;

  throw new Error(
    "Invalid backup file format"
  );
}

export async function importDatabase(
  backupUri: string
) {
  try {
    await closeDatabase();

    await FileSystem.deleteAsync(
      DB_PATH_LOCAL,
      { idempotent: true }
    );

    const base64 =
      await FileSystem.readAsStringAsync(
        backupUri,
        {
          encoding:
            FileSystem.EncodingType.Base64,
        }
      );

    await FileSystem.writeAsStringAsync(
      DB_PATH_LOCAL,
      base64,
      {
        encoding:
          FileSystem.EncodingType.Base64,
      }
    );

    await reopenDatabase();

    return { success: true };
  } catch (err: any) {
    console.log(
      "importDatabase error",
      err
    );

    return {
      success: false,
      error: err.message || err,
    };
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

async function getBackupDirectoryUri() {
  const savedUri = await AsyncStorage.getItem(BACKUP_FOLDER_KEY);

  if (savedUri) {
    return savedUri;
  }

  const permission =
    await FileSystem.StorageAccessFramework
      .requestDirectoryPermissionsAsync();

  if (!permission.granted) {
    throw new Error("Permission denied");
  }

  let targetUri = permission.directoryUri;

  try {
    targetUri =
      await FileSystem.StorageAccessFramework
        .createDirectoryAsync(
          permission.directoryUri,
          "Oud-Backup"
        );
  } catch {}

  await AsyncStorage.setItem(
    BACKUP_FOLDER_KEY,
    targetUri
  );

  return targetUri;
}

export default {
  ensureDirs,
  exportDatabaseToPublicFolder,
  importDatabase,
  listBackups,
  deleteBackup,
  getBackupDirectoryUri,
  exportDatabase,
  exportDatabaseManual
};
