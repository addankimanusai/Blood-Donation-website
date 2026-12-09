import mysql from 'mysql2/promise';
import { env } from './env.js';

export const db = mysql.createPool({
  host: env.database.host,
  port: env.database.port,
  database: env.database.name,
  user: env.database.user,
  password: env.database.password,
  waitForConnections: true,
  connectionLimit: 10,
  namedPlaceholders: true,
  multipleStatements: true,
  // Railway's MySQL service authenticates with caching_sha2_password. The
  // application connects only through Railway's private service network, so
  // mysql2 may retrieve the server's public key for this authentication flow.
  allowPublicKeyRetrieval: true,
  timezone: 'Z'
});

export async function query(sql, params = {}) {
  const [rows] = await db.execute(sql, params);
  return rows;
}
