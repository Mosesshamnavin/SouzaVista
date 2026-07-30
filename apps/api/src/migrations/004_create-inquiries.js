/* eslint-disable @typescript-eslint/no-require-imports */
/**
 * Migration 004: Create inquiries table.
 *
 * Design decisions:
 * - Unique constraint on (property_id, user_id) prevents duplicate inquiries
 *   per user per property. App-level "24-hour window" check provides additional
 *   time-based duplicate prevention.
 * - status defaults to 'pending' — owner can mark as 'responded' or 'closed'
 * - contact_phone is stored here (not just from user profile) because the
 *   inquiring user might want to provide a different contact number
 */

exports.up = (pgm) => {
  pgm.sql(`
    CREATE TABLE inquiries (
      id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
      property_id   UUID NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
      user_id       UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      message       TEXT NOT NULL CHECK (char_length(message) BETWEEN 10 AND 1000),
      contact_phone VARCHAR(20) NOT NULL,
      status        inquiry_status NOT NULL DEFAULT 'pending',
      created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE (property_id, user_id)
    );
  `);

  // Fast lookup: all inquiries for a property (for property owner)
  pgm.sql('CREATE INDEX idx_inquiries_property ON inquiries (property_id, created_at DESC);');

  // Fast lookup: all inquiries by a user (for user dashboard)
  pgm.sql('CREATE INDEX idx_inquiries_user ON inquiries (user_id, created_at DESC);');
};

exports.down = (pgm) => {
  pgm.sql('DROP TABLE IF EXISTS inquiries CASCADE;');
};
