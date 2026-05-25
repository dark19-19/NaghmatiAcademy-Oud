import fs from 'fs';
import path from 'path';

import db from './database';

const migrationsPath = path.join(__dirname, '../../database/migrations');

export function runMigrations() {
  db.serialize(() => {
    db.run(`
      CREATE TABLE IF NOT EXISTS migrations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL UNIQUE,
        executed_at TEXT DEFAULT CURRENT_TIMESTAMP
      )
    `);

    const migrationFiles = fs
      .readdirSync(migrationsPath)
      .filter((file) => file.endsWith('.sql'));

    migrationFiles.forEach((file) => {
      db.get(
        `SELECT * FROM migrations WHERE name = ?`,
        [file],
        (error, row) => {
          if (error) {
            console.error(error.message);
            return;
          }

          if (!row) {
            const migrationPath = path.join(migrationsPath, file);

            const sql = fs.readFileSync(migrationPath, 'utf-8');

            db.exec(sql, (execError) => {
              if (execError) {
                console.error(`Migration failed: ${file}`);
                console.error(execError.message);
              } else {
                db.run(
                  `INSERT INTO migrations (name) VALUES (?)`,
                  [file]
                );

                console.log(`Migration executed: ${file}`);
              }
            });
          }
        }
      );
    });
  });
}