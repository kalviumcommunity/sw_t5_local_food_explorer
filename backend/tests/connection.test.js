import { describe, expect, it, vi } from 'vitest';
import { checkDatabaseConnection } from '../src/connection.js';

describe('PostgreSQL connectivity check', () => {
  it('resolves when a database query succeeds', async () => {
    const database = { query: vi.fn().mockResolvedValue({ rows: [{ '?column?': 1 }] }) };
    await expect(checkDatabaseConnection(database)).resolves.toBeUndefined();
    expect(database.query).toHaveBeenCalledWith('SELECT 1');
  });

  it('reports an unavailable database instead of hiding the connection error', async () => {
    const database = { query: vi.fn().mockRejectedValue(new Error('connection refused')) };
    await expect(checkDatabaseConnection(database)).rejects.toThrow('connection refused');
  });
});
