import { dbRun } from "./helpers";
import { db } from "./database";

export async function initializeDatabase() {
await db.execAsync(`
  PRAGMA foreign_keys = ON;
`);

  await dbRun(`
        CREATE TABLE IF NOT EXISTS students (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  location TEXT,
  total_amount REAL NOT NULL,
  start_date TEXT,
  total_lessons INTEGER DEFAULT 0,
  remaining_lessons INTEGER DEFAULT 0,
  remaining_amount REAL DEFAULT 0,
  attended_count INTEGER DEFAULT 0,
  notes TEXT,
  is_temporary INTEGER DEFAULT 0,
  is_active INTEGER DEFAULT 1,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);
        `);

  await dbRun(`
                CREATE TABLE IF NOT EXISTS lessons (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER NOT NULL,
      lesson_day TEXT NOT NULL,
      lesson_time TEXT NOT NULL,
      duration INTEGER NOT NULL,
      notes TEXT,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(student_id)
        REFERENCES students(id) ON DELETE CASCADE
    )
            `);

  await dbRun(`
            CREATE TABLE IF NOT EXISTS payments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  student_id INTEGER NOT NULL,
  amount REAL NOT NULL,
  payment_date TEXT NOT NULL,
  notes TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(student_id) REFERENCES students(id) ON DELETE CASCADE
);
        `);

        await dbRun(`
  CREATE TABLE IF NOT EXISTS app_meta (
    key TEXT PRIMARY KEY,
    value TEXT
  )
`);
}
