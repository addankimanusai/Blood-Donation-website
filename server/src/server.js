import { app } from './app.js';
import { db } from './config/database.js';
import { assertEnvironment, env } from './config/env.js';
import { migrateDatabase } from './database/migrate.js';

assertEnvironment();

// Railway must be able to reach the HTTP service while MySQL finishes starting.
// Database initialization retries in the background instead of preventing the
// health endpoint from starting.
async function initializeDatabase() {
  try {
    await db.query('SELECT 1');
    await migrateDatabase();
    console.log('Database connection and schema are ready.');
  } catch (error) {
    console.error(`Database initialization failed: ${error.message}. Retrying in 15 seconds.`);
    setTimeout(initializeDatabase, 15_000);
  }
}

app.listen(env.port, '0.0.0.0', () => {
  console.log(`Blood Bond API running on port ${env.port}`);
  initializeDatabase();
});
