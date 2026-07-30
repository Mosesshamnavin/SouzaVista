/* eslint-disable @typescript-eslint/no-require-imports */
/**
 * Migration 003: Create property_images table.
 *
 * Design decision — why images are a separate table, not JSONB array:
 *
 * 1. VARIABLE CARDINALITY: A property has 0–20 images. Storing as JSONB[]
 *    means every image add/delete/reorder requires a full-row UPDATE with
 *    the entire array. A separate table allows surgical INSERT/DELETE/UPDATE
 *    on individual images.
 *
 * 2. REFERENTIAL INTEGRITY: A separate table gives us FK constraints
 *    (ON DELETE CASCADE when property is deleted). JSONB has no FK support.
 *
 * 3. INDEXED LOOKUPS: We can efficiently query "get primary image for property"
 *    or "all images sorted by sort_order" with B-tree indexes. JSONB would
 *    require GIN indexes and less efficient path queries.
 *
 * 4. STORAGE EFFICIENCY: Only image URLs change, not the entire property row.
 *    This reduces WAL (write-ahead log) volume and VACUUM overhead.
 */

exports.up = (pgm) => {
  pgm.sql(`
    CREATE TABLE property_images (
      id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
      property_id UUID NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
      url         VARCHAR(500) NOT NULL,
      is_primary  BOOLEAN NOT NULL DEFAULT false,
      sort_order  SMALLINT NOT NULL DEFAULT 0
    );
  `);

  // Fast lookup: all images for a property, ordered
  pgm.sql('CREATE INDEX idx_property_images_property ON property_images (property_id, sort_order);');

  // Ensure at most one primary image per property (partial unique index)
  pgm.sql('CREATE UNIQUE INDEX idx_property_images_primary ON property_images (property_id) WHERE is_primary = true;');
};

exports.down = (pgm) => {
  pgm.sql('DROP TABLE IF EXISTS property_images CASCADE;');
};
