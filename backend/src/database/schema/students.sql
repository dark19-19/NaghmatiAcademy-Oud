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

  notes TEXT,

  is_active INTEGER DEFAULT 1,

  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);