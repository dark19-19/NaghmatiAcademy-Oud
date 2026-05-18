CREATE TABLE IF NOT EXISTS lessons (
  id INTEGER PRIMARY KEY AUTOINCREMENT,

  student_id INTEGER NOT NULL,

  lesson_datetime TEXT NOT NULL,

  duration INTEGER NOT NULL,

  status TEXT DEFAULT 'scheduled',

  notes TEXT,

  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP,

  FOREIGN KEY(student_id) REFERENCES students(id)
);