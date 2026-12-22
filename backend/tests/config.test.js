import { describe, expect, it } from 'vitest';
import { getDatabaseConfig, getServerPort } from '../src/config.js';

const validDatabaseEnv = {
  DB_HOST: 'localhost',
  DB_PORT: '5432',
  DB_NAME: 'local_food',
  DB_USER: 'postgres',
  DB_PASSWORD: '',
};

describe('database configuration', () => {
  it('builds a PostgreSQL pool config from individual environment variables', () => {
    expect(getDatabaseConfig(validDatabaseEnv)).toEqual({
      host: 'localhost',
      port: 5432,
      database: 'local_food',
      user: 'postgres',
      password: '',
    });
  });

  it('accepts a PostgreSQL connection URL', () => {
    expect(getDatabaseConfig({ DATABASE_URL: 'postgresql://user:pass@localhost/local_food' }))
      .toEqual({ connectionString: 'postgresql://user:pass@localhost/local_food' });
  });

  it('rejects missing required variables and invalid ports', () => {
    expect(() => getDatabaseConfig({})).toThrow('Missing required environment variable DB_HOST');
    expect(() => getDatabaseConfig({ ...validDatabaseEnv, DB_PASSWORD: undefined }))
      .toThrow('Missing required environment variable DB_PASSWORD');
    expect(() => getDatabaseConfig({ ...validDatabaseEnv, DB_PORT: '70000' }))
      .toThrow('DB_PORT must be an integer');
  });

  it('uses the default HTTP port and rejects invalid configured ports', () => {
    expect(getServerPort({})).toBe(5000);
    expect(getServerPort({ PORT: '5050' })).toBe(5050);
    expect(() => getServerPort({ PORT: '0' })).toThrow('PORT must be an integer');
  });
});
