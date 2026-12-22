import pg from 'pg';
import { getDatabaseConfig } from './config.js';

const { Pool } = pg;

export const pool = new Pool(getDatabaseConfig());

pool.on('error', (error) => {
  console.error('Unexpected PostgreSQL pool error:', error);
});
