import dotenv from 'dotenv';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
dotenv.config({ path: resolve(projectRoot, '.env') });

function requiredValue(env, name) {
  const value = env[name]?.trim();
  if (!value) {
    throw new Error(
      `Missing required environment variable ${name}. Configure it in the project .env file or process environment.`,
    );
  }
  return value;
}

function parsePort(value, name) {
  const port = Number(value);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(`${name} must be an integer between 1 and 65535.`);
  }
  return port;
}

export function getDatabaseConfig(env = process.env) {
  if (env.DATABASE_URL?.trim()) {
    let databaseUrl;
    try {
      databaseUrl = new URL(env.DATABASE_URL.trim());
    } catch {
      throw new Error('DATABASE_URL must be a valid PostgreSQL connection URL.');
    }

    if (!['postgres:', 'postgresql:'].includes(databaseUrl.protocol)) {
      throw new Error('DATABASE_URL must use the postgres:// or postgresql:// scheme.');
    }

    return { connectionString: env.DATABASE_URL.trim() };
  }

  const host = requiredValue(env, 'DB_HOST');
  const port = parsePort(requiredValue(env, 'DB_PORT'), 'DB_PORT');
  const database = requiredValue(env, 'DB_NAME');
  const user = requiredValue(env, 'DB_USER');
  if (env.DB_PASSWORD === undefined) {
    throw new Error(
      'Missing required environment variable DB_PASSWORD. Set it in the project .env file; use an empty value only when your PostgreSQL authentication allows it.',
    );
  }

  return {
    host,
    port,
    database,
    user,
    password: env.DB_PASSWORD,
  };
}

export function getServerPort(env = process.env) {
  if (!env.PORT?.trim()) {
    return 5000;
  }
  return parsePort(env.PORT, 'PORT');
}
