import { checkDatabaseConnection } from '../src/connection.js';
import { pool } from '../src/database.js';

try {
  await checkDatabaseConnection(pool);
  console.log('PostgreSQL connection successful.');
} catch (error) {
  console.error('PostgreSQL connection failed:', error.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
