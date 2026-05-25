import dotenv from 'dotenv';

import app from './app';

import { runMigrations } from './database/migrationRunner';

dotenv.config();

runMigrations();

const PORT = process.env.PORT || 3012;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});