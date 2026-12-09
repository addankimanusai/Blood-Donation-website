import { app } from './app.js';
import { db } from './config/database.js';
import { assertEnvironment, env } from './config/env.js';
import { migrateDatabase } from './database/migrate.js';

try {
  assertEnvironment();
  await db.query('SELECT 1');
  await migrateDatabase();
  app.listen(env.port, () => console.log(`Blood Bond API running on port ${env.port}`));
} catch (error) {
  console.error('Unable to start Blood Bond API:', error.message);
  process.exit(1);
}
