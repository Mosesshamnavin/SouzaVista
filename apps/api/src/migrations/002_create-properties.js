/* eslint-disable @typescript-eslint/no-require-imports */
/**
 * Migration 002: Create properties table with indexes.
 *
 * Design decisions:
 * - owner_id FK → users(id) with ON DELETE CASCADE: if a user is deleted,
 *   their listings are removed. In practice, users would be soft-deleted,
 *   but the FK constraint ensures referential integrity.
 * - city is a plain VARCHAR, NOT a separate normalized table. Rationale:
 *   At this scale, city is a filter value. A separate cities table would
 *   add a JOIN to every property query for zero practical benefit.
 *   If we needed city metadata (lat/lng, state, population), we'd normalize.
 * - price is BIGINT not DECIMAL: we store price in whole currency units (INR).
 *   BIGINT avoids floating-point issues and is faster for range comparisons.
 * - search_vector is a stored tsvector column, auto-updated via trigger.
 *   This is dramatically faster than computing tsvector at query time.
 *
 * Indexes:
 * - Individual B-tree indexes on city, property_type, price, bedrooms, created_at
 * - Composite index on (city, property_type, price) for the most common filter combo
 * - GIN index on search_vector for full-text search
 *
 * Why GIN + tsvector beats LIKE '%query%' at 50k+ rows:
 * - LIKE '%query%' forces a sequential scan (no index can help with leading %)
 * - At 50k rows, that's ~200ms+ per query
 * - GIN + tsvector uses an inverted index: O(log n) lookup, ~2-5ms at 50k rows
 * - tsvector also supports stemming (e.g., "apartments" matches "apartment"),
 *   ranking (ts_rank), and language-aware tokenization
 */

exports.up = (pgm) => {
  // Create properties table
  pgm.sql(`
    CREATE TABLE properties (
      id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
      owner_id      UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      title         VARCHAR(200) NOT NULL,
      description   TEXT NOT NULL,
      city          VARCHAR(100) NOT NULL,
      locality      VARCHAR(200) NOT NULL,
      property_type property_type NOT NULL,
      bedrooms      SMALLINT NOT NULL CHECK (bedrooms >= 0),
      bathrooms     SMALLINT NOT NULL CHECK (bathrooms >= 0),
      area_sqft     INTEGER NOT NULL CHECK (area_sqft > 0),
      price         BIGINT NOT NULL CHECK (price > 0),
      listing_type  listing_type NOT NULL,
      status        property_status NOT NULL DEFAULT 'active',
      search_vector TSVECTOR,
      created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  // --- Individual B-tree indexes ---
  pgm.sql('CREATE INDEX idx_properties_city ON properties (city);');
  pgm.sql('CREATE INDEX idx_properties_type ON properties (property_type);');
  pgm.sql('CREATE INDEX idx_properties_price ON properties (price);');
  pgm.sql('CREATE INDEX idx_properties_bedrooms ON properties (bedrooms);');
  pgm.sql('CREATE INDEX idx_properties_created ON properties (created_at DESC);');
  pgm.sql('CREATE INDEX idx_properties_status ON properties (status);');
  pgm.sql('CREATE INDEX idx_properties_owner ON properties (owner_id);');

  // --- Composite index for common filter combo ---
  // Covers: WHERE city = X AND property_type = Y AND price BETWEEN A AND B
  // PostgreSQL can use this for any left-prefix subset (city alone, city+type, city+type+price)
  pgm.sql('CREATE INDEX idx_properties_city_type_price ON properties (city, property_type, price);');

  // --- GIN index for full-text search ---
  pgm.sql('CREATE INDEX idx_properties_search ON properties USING GIN (search_vector);');

  // --- Trigger to auto-update search_vector on INSERT/UPDATE ---
  // Combines title (weight A = highest), locality (weight B), description (weight C)
  // This means title matches rank higher than description matches
  pgm.sql(`
    CREATE OR REPLACE FUNCTION properties_search_vector_update() RETURNS trigger AS $$
    BEGIN
      NEW.search_vector :=
        setweight(to_tsvector('english', COALESCE(NEW.title, '')), 'A') ||
        setweight(to_tsvector('english', COALESCE(NEW.locality, '')), 'B') ||
        setweight(to_tsvector('english', COALESCE(NEW.description, '')), 'C');
      RETURN NEW;
    END;
    $$ LANGUAGE plpgsql;
  `);

  pgm.sql(`
    CREATE TRIGGER trg_properties_search_vector
    BEFORE INSERT OR UPDATE OF title, locality, description
    ON properties
    FOR EACH ROW
    EXECUTE FUNCTION properties_search_vector_update();
  `);

  // --- Trigger to auto-update updated_at on UPDATE ---
  pgm.sql(`
    CREATE OR REPLACE FUNCTION update_updated_at() RETURNS trigger AS $$
    BEGIN
      NEW.updated_at = NOW();
      RETURN NEW;
    END;
    $$ LANGUAGE plpgsql;
  `);

  pgm.sql(`
    CREATE TRIGGER trg_properties_updated_at
    BEFORE UPDATE ON properties
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at();
  `);
};

exports.down = (pgm) => {
  pgm.sql('DROP TRIGGER IF EXISTS trg_properties_updated_at ON properties;');
  pgm.sql('DROP TRIGGER IF EXISTS trg_properties_search_vector ON properties;');
  pgm.sql('DROP FUNCTION IF EXISTS update_updated_at();');
  pgm.sql('DROP FUNCTION IF EXISTS properties_search_vector_update();');
  pgm.sql('DROP TABLE IF EXISTS properties CASCADE;');
};
