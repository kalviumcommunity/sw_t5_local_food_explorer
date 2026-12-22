import { createApp } from './app.js';
import { getServerPort } from './config.js';
import { checkDatabaseConnection } from './connection.js';
import { pool } from './database.js';

const port = getServerPort();
const app = createApp(pool);

try {
  await checkDatabaseConnection(pool);
  app.listen(port, () => {
    console.log(`Local Food Explorer API listening on port ${port}.`);
  });
} catch (error) {
  console.error(
    'Unable to connect to PostgreSQL. Check that the server is running and the database environment variables are correct.',
    error.message,
  );
  await pool.end();
  process.exitCode = 1;
}
