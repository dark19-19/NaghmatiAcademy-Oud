import * as SQLite from "expo-sqlite";
// expo-file-system types may be missing in some environments — ignore to avoid build-time type errors
// @ts-ignore
import * as FileSystem from "expo-file-system";

export const DB_NAME = "academy.db";

// Some environments (test runners) may not provide FileSystem.documentDirectory.
// Use a safe base or empty string to avoid producing 'undefined' in paths.
const BASE_DIR = FileSystem?.documentDirectory ?? "";
export const SQLITE_DIR = BASE_DIR ? `${BASE_DIR}SQLite/` : "";
export const DB_PATH = SQLITE_DIR ? `${SQLITE_DIR}${DB_NAME}` : DB_NAME;

// Open the database (expo-sqlite stores DB files under the app document directory)
export const db = SQLite.openDatabaseSync(DB_NAME);
