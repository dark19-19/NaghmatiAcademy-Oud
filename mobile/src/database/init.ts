import { dbRun } from "./helpers";
import { db } from "./database";

export async function initializeDatabase() {
await db.execAsync(`
  PRAGMA foreign_keys = ON;
`);

  await dbRun(`
        CREATE TABLE IF NOT EXISTS students (
  id INTEGER PRIMARY KEY AUTOINCREMENT,

  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,

  contact_info TEXT,
  location TEXT,
  nationality TEXT,

  total_amount REAL NOT NULL,

  start_date TEXT,

  lessons_per_week INTEGER,
  total_lessons INTEGER DEFAULT 0,
  remaining_lessons INTEGER DEFAULT 0,

  notes TEXT,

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
                CREATE TABLE IF NOT EXISTS lesson_attendance (
      id INTEGER PRIMARY KEY AUTOINCREMENT,

      lesson_id INTEGER NOT NULL,

      week_start_date TEXT NOT NULL,

      completed_at TEXT NOT NULL,

      created_at TEXT DEFAULT CURRENT_TIMESTAMP,

      FOREIGN KEY(lesson_id)
        REFERENCES lessons(id) ON DELETE CASCADE
    )

        `);

        await dbRun(`
  CREATE TABLE IF NOT EXISTS app_meta (
    key TEXT PRIMARY KEY,
    value TEXT
  )
`);
}
