import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { db } from '../config/database.js';
import { seedDemoData } from './seedDemoData.js';

const directory = path.dirname(fileURLToPath(import.meta.url));
const schemaPath = path.resolve(directory, '../../../database/schema.sql');

export async function migrateDatabase() {
  const schema = await readFile(schemaPath, 'utf8');
  await db.query(schema);
  await db.query('ALTER TABLE users ADD COLUMN IF NOT EXISTS failed_login_attempts INT NOT NULL DEFAULT 0');
  await db.query('ALTER TABLE users ADD COLUMN IF NOT EXISTS locked_until DATETIME NULL');
  await seedDemoData();
  console.log('Database schema is ready.');
}
