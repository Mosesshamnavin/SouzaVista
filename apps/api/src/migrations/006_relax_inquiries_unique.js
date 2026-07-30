/* eslint-disable @typescript-eslint/no-require-imports */
/**
 * Migration 006: Relax inquiries unique constraint.
 *
 * Design decision:
 * In Migration 004, we added a UNIQUE(property_id, user_id) constraint.
 * However, the business requirements specify preventing duplicate inquiries
 * "within 24 hours". A hard DB unique constraint prevents a user from EVER
 * inquiring about the same property again, even if the owner closed the old
 * inquiry or a year has passed.
 *
 * We are dropping the DB constraint and shifting this logic to the application
 * layer (Service), which will enforce the "24-hour window" rule while allowing
 * valid repeat inquiries later.
 */

exports.up = (pgm) => {
  pgm.sql('ALTER TABLE inquiries DROP CONSTRAINT IF EXISTS inquiries_property_id_user_id_key;');
};

exports.down = (pgm) => {
  // We can't safely re-add it in the down migration if duplicates exist,
  // but we add it back for symmetry.
  pgm.sql('ALTER TABLE inquiries ADD CONSTRAINT inquiries_property_id_user_id_key UNIQUE (property_id, user_id);');
};
