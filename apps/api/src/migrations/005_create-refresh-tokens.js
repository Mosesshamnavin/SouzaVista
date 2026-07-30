/* eslint-disable @typescript-eslint/no-require-imports */
/**
 * Migration 005: Create refresh_tokens table.
 *
 * Design decisions:
 * - token_hash stores a SHA-256 hash of the refresh token, NOT the raw token.
 *   If the DB is compromised, attackers cannot use stolen hashes to generate
 *   valid refresh tokens (one-way hash).
 * - expires_at allows the DB to enforce token expiry (not just JWT expiry).
 * - revoked flag enables immediate token revocation (e.g., on logout or
 *   password change) without waiting for expiry.
 * - Index on (user_id, revoked) supports efficient "revoke all tokens for user"
 *   and "find active tokens for user" queries.
 */

exports.up = (pgm) => {
  pgm.sql(`
    CREATE TABLE refresh_tokens (
      id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
      user_id    UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      token_hash VARCHAR(255) NOT NULL UNIQUE,
      expires_at TIMESTAMPTZ NOT NULL,
      revoked    BOOLEAN NOT NULL DEFAULT false,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  // Lookup by token hash (for token verification)
  pgm.sql('CREATE INDEX idx_refresh_tokens_hash ON refresh_tokens (token_hash);');

  // Lookup by user (for revoking all user tokens on logout/password change)
  pgm.sql('CREATE INDEX idx_refresh_tokens_user ON refresh_tokens (user_id, revoked);');

  // Cleanup: find expired tokens for periodic purging
  pgm.sql('CREATE INDEX idx_refresh_tokens_expires ON refresh_tokens (expires_at) WHERE revoked = false;');
};

exports.down = (pgm) => {
  pgm.sql('DROP TABLE IF EXISTS refresh_tokens CASCADE;');
};
