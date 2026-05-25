DROP TABLE IF EXISTS lessons;

CREATE TABLE IF NOT EXISTS lessons (
      id INTEGER PRIMARY KEY AUTOINCREMENT,

      student_id INTEGER NOT NULL,

      lesson_day TEXT NOT NULL,

      lesson_time TEXT NOT NULL,

      duration INTEGER NOT NULL,

      notes TEXT,

      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP,

      FOREIGN KEY(student_id)
        REFERENCES students(id)
    )