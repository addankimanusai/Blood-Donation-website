import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { db } from '../config/database.js';
import { seedDemoData } from './seedDemoData.js';

const directory = path.dirname(fileURLToPath(import.meta.url));
const schemaPath = path.resolve(directory, '../../../database/schema.sql');

async function addUserColumnIfMissing(column, definition) {
  const [columns] = await db.query(
    `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'users' AND COLUMN_NAME = ?`,
    [column]
  );
  if (!columns.length) await db.query(`ALTER TABLE users ADD COLUMN ${column} ${definition}`);
}

export async function migrateDatabase() {
  const schema = await readFile(schemaPath, 'utf8');
  await db.query(schema);
  await addUserColumnIfMissing('failed_login_attempts', 'INT NOT NULL DEFAULT 0');
  await addUserColumnIfMissing('locked_until', 'DATETIME NULL');
  await seedDemoData();
  console.log('Database schema is ready.');
}
