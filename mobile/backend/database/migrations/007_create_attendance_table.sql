    CREATE TABLE IF NOT EXISTS lesson_attendance (
      id INTEGER PRIMARY KEY AUTOINCREMENT,

      lesson_id INTEGER NOT NULL,

      week_start_date TEXT NOT NULL,

      completed_at TEXT NOT NULL,

      created_at TEXT DEFAULT CURRENT_TIMESTAMP,

      FOREIGN KEY(lesson_id)
        REFERENCES lessons(id)
    )
