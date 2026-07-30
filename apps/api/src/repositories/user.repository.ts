import { query } from '../config/database';
import { UserRow } from '@souzavista/shared';

/**
 * User Repository — pure data access layer.
 * All SQL lives here. No business logic.
 */

export async function findByEmail(email: string): Promise<UserRow | null> {
  const result = await query<UserRow>(
    'SELECT * FROM users WHERE email = $1',
    [email],
  );
  return result.rows[0] || null;
}

export async function findById(id: string): Promise<UserRow | null> {
  const result = await query<UserRow>(
    'SELECT * FROM users WHERE id = $1',
    [id],
  );
  return result.rows[0] || null;
}

export async function create(data: {
  name: string;
  email: string;
  password_hash: string;
  phone?: string;
}): Promise<UserRow> {
  const result = await query<UserRow>(
    `INSERT INTO users (name, email, password_hash, phone)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [data.name, data.email, data.password_hash, data.phone || null],
  );
  return result.rows[0];
}

// ---- Refresh Token operations ----

export async function createRefreshToken(data: {
  user_id: string;
  token_hash: string;
  expires_at: Date;
}): Promise<void> {
  await query(
    `INSERT INTO refresh_tokens (user_id, token_hash, expires_at)
     VALUES ($1, $2, $3)`,
    [data.user_id, data.token_hash, data.expires_at],
  );
}

export async function findRefreshToken(tokenHash: string) {
  const result = await query(
    `SELECT * FROM refresh_tokens
     WHERE token_hash = $1 AND revoked = false AND expires_at > NOW()`,
    [tokenHash],
  );
  return result.rows[0] || null;
}

/**
 * Revoke a specific refresh token (used during rotation).
 * Old token is revoked, new token is issued.
 */
export async function revokeRefreshToken(tokenHash: string): Promise<void> {
  await query(
    'UPDATE refresh_tokens SET revoked = true WHERE token_hash = $1',
    [tokenHash],
  );
}

/**
 * Revoke ALL refresh tokens for a user (used on logout / password change).
 */
export async function revokeAllUserTokens(userId: string): Promise<void> {
  await query(
    'UPDATE refresh_tokens SET revoked = true WHERE user_id = $1 AND revoked = false',
    [userId],
  );
}
