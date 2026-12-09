import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { db } from '../config/database.js';

const directory = path.dirname(fileURLToPath(import.meta.url));
const schemaPath = path.resolve(directory, '../../../database/schema.sql');

export async function migrateDatabase() {
  const schema = await readFile(schemaPath, 'utf8');
  await db.query(schema);
  console.log('Database schema is ready.');
}
