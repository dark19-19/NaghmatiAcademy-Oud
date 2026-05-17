import fs from 'fs';
import path from 'path';

import db from './database';

const schemaPath = path.join(__dirname, './schema');

export function initializeDatabase() {
  const files = fs.readdirSync(schemaPath);

  files.forEach((file) => {
    const filePath = path.join(schemaPath, file);

    const sql = fs.readFileSync(filePath, 'utf-8');

    db.exec(sql, (error) => {
      if (error) {
        console.error(`Error initializing ${file}:`, error.message);
      } else {
        console.log(`Initialized: ${file}`);
      }
    });
  });

  console.log('Database initialization completed');
}