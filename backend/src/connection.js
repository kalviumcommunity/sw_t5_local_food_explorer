export async function checkDatabaseConnection(database) {
  await database.query('SELECT 1');
}
