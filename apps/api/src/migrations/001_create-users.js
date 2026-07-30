/* eslint-disable @typescript-eslint/no-require-imports */
/**
 * Migration 001: Create extension, enums, and users table.
 *
 * Design decisions:
 * - uuid-ossp extension for UUID generation (preferred over SERIAL for:
 *   distributed systems, no sequential ID leakage, merge-safe)
 * - Enums as PostgreSQL types (enforced at DB level, not just app level)
 * - users table is intentionally simple — no address/profile normalization
 *   because this is a listing platform, not a social network
 */

exports.up = (pgm) => {
  // Enable UUID generation
  pgm.sql('CREATE EXTENSION IF NOT EXISTS "uuid-ossp";');

  // Create enum types
  pgm.sql(`
    CREATE TYPE user_role AS ENUM ('user', 'admin');
    CREATE TYPE property_type AS ENUM ('apartment', 'house', 'villa', 'plot', 'commercial', 'pg');
    CREATE TYPE listing_type AS ENUM ('rent', 'sale');
    CREATE TYPE property_status AS ENUM ('active', 'inactive', 'deleted');
    CREATE TYPE inquiry_status AS ENUM ('pending', 'responded', 'closed');
  `);

  // Create users table
  pgm.sql(`
    CREATE TABLE users (
      id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
      name          VARCHAR(100) NOT NULL,
      email         VARCHAR(255) NOT NULL UNIQUE,
      password_hash VARCHAR(255) NOT NULL,
      phone         VARCHAR(20),
      role          user_role NOT NULL DEFAULT 'user',
      created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  // Index on email for login lookups
  pgm.sql('CREATE INDEX idx_users_email ON users (email);');
};

exports.down = (pgm) => {
  pgm.sql('DROP TABLE IF EXISTS users CASCADE;');
  pgm.sql("DROP TYPE IF EXISTS inquiry_status, property_status, listing_type, property_type, user_role CASCADE;");
  pgm.sql('DROP EXTENSION IF EXISTS "uuid-ossp";');
};
