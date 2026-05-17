CREATE TABLE IF NOT EXISTS payments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,

  student_id INTEGER NOT NULL,

  amount REAL NOT NULL,

  payment_date TEXT NOT NULL,

  notes TEXT,

  created_at TEXT DEFAULT CURRENT_TIMESTAMP,

  FOREIGN KEY(student_id) REFERENCES students(id)
);