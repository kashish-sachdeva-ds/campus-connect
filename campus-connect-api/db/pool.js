import pg from 'pg';

const { Pool } = pg;
const connectionString = process.env.DATABASE_URL || '';

// Enable SSL for remote Postgres hosts in production while keeping local/Docker DB working
const needsSsl =
  process.env.DATABASE_SSL === 'true' ||
  (process.env.NODE_ENV === 'production' &&
    !connectionString.includes('localhost') &&
    !connectionString.includes('127.0.0.1') &&
    !connectionString.includes('@db:'));

export const pool = new Pool({
  connectionString,
  ...(needsSsl ? { ssl: { rejectUnauthorized: false } } : {}),
});
