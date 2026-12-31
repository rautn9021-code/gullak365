import mysql from 'mysql2/promise';
import config from '../knexfile.js';

const { host, port, user, password, database } = config.connection;
const db = await mysql.createConnection({ host, port, user, password });
try {
  await db.query('CREATE DATABASE IF NOT EXISTS ?? CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci', [database]);
} catch (e) {
  // Managed hosts often forbid CREATE DATABASE; the database then already exists.
  console.warn(`Skipped database creation: ${e.message}`);
}
await db.end();
