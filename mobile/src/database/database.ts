import * as SQLite from "expo-sqlite";

export const DB_NAME = "academy.db";

export let db = SQLite.openDatabaseSync(DB_NAME);

export function getDatabase() {
  return db;
}

export async function reloadDatabase() {
  try {
    await db.closeAsync();
  } catch (err) {
    console.log("close db error", err);
  }

  db = SQLite.openDatabaseSync(DB_NAME);

  return db;
}

export function closeDatabase() {
  try {
    db.closeSync?.();
  } catch (e) {
    console.log("closeDatabase error", e);
  }
}

export function reopenDatabase() {
  db = SQLite.openDatabaseSync(DB_NAME);
  return db;
}

export async function resetDatabaseData() {
  const tables = ["lesson_attendance", "payments", "lessons", "students", "app_meta"];
  for (const table of tables) {
    await db.runAsync(`DROP TABLE IF EXISTS ${table}`);
  }
}
