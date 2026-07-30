import { Pool, QueryResultRow } from 'pg';
import { env } from './env';

/**
 * PostgreSQL connection pool.
 *
 * Pool is preferred over single client because:
 * - Reuses connections (avoids TCP handshake per query)
 * - Handles concurrent requests (Express is async/multi-request)
 * - Auto-reconnects on transient failures
 *
 * max: 20 is a safe default for a single-server deployment.
 * In production behind a PgBouncer, this would be lower (5-10).
 */
const isSSL = env.DATABASE_URL.includes('sslmode=require') || env.DATABASE_URL.includes('.neon.tech');

export const pool = new Pool({
  connectionString: env.DATABASE_URL,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
  ssl: isSSL ? { rejectUnauthorized: false } : false,
});

// Log connection events in dev
pool.on('connect', () => {
  if (env.isDev) {
    console.info('[DB] Client connected to PostgreSQL');
  }
});

pool.on('error', (err) => {
  console.error('[DB] Unexpected pool error:', err.message);
});

/**
 * Helper to run a single query.
 * Uses parameterized queries to prevent SQL injection.
 */
export async function query<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params?: unknown[],
) {
  const start = Date.now();
  const result = await pool.query<T>(text, params);
  const duration = Date.now() - start;

  if (env.isDev) {
    console.info(`[DB] Query executed in ${duration}ms — rows: ${result.rowCount}`);
  }

  return result;
}

/**
 * Gracefully close the pool (used on shutdown).
 */
export async function closePool() {
  await pool.end();
  console.info('[DB] Connection pool closed');
}
