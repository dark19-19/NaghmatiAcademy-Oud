import sqlite3 from 'sqlite3';
import path from 'path';

const dbPath = path.join(__dirname, '../../../database/database.db');

const db = new sqlite3.Database(dbPath, (error) => {
  if (error) {
    console.error('Database connection failed:', error.message);
  } else {
    console.log('Connected to SQLite database');
  }
});

db.run('PRAGMA foreign_keys = ON');

export default db;