import { query, pool } from '../config/database';
import { PropertyDetail, PropertyListItem, PropertyStatus } from '@souzavista/shared';

/**
 * Property Repository — handles properties and their images.
 * Uses transactions for multi-table inserts/updates.
 */

export async function create(
  data: Omit<PropertyDetail, 'id' | 'created_at' | 'updated_at' | 'status' | 'images' | 'owner_name'>,
  images: { url: string; is_primary: boolean; sort_order: number }[]
): Promise<string> {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // 1. Insert property
    const propRes = await client.query(
      `INSERT INTO properties (
        owner_id, title, description, city, locality, property_type,
        bedrooms, bathrooms, area_sqft, price, listing_type
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
      RETURNING id`,
      [
        data.owner_id, data.title, data.description, data.city, data.locality,
        data.property_type, data.bedrooms, data.bathrooms, data.area_sqft,
        data.price, data.listing_type,
      ]
    );
    const propertyId = propRes.rows[0].id;

    // 2. Insert images if any
    if (images.length > 0) {
      // Build batch insert query
      const values: any[] = [];
      const placeholders = images.map((img, i) => {
        const offset = i * 4;
        values.push(propertyId, img.url, img.is_primary, img.sort_order);
        return `($${offset + 1}, $${offset + 2}, $${offset + 3}, $${offset + 4})`;
      }).join(', ');

      await client.query(
        `INSERT INTO property_images (property_id, url, is_primary, sort_order)
         VALUES ${placeholders}`,
        values
      );
    }

    await client.query('COMMIT');
    return propertyId;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

export async function findById(id: string): Promise<PropertyDetail | null> {
  const result = await query(
    `SELECT 
      p.*,
      u.name as owner_name,
      COALESCE(
        json_agg(
          json_build_object(
            'id', pi.id,
            'property_id', pi.property_id,
            'url', pi.url,
            'is_primary', pi.is_primary,
            'sort_order', pi.sort_order
          ) ORDER BY pi.sort_order ASC
        ) FILTER (WHERE pi.id IS NOT NULL),
        '[]'
      ) as images
     FROM properties p
     JOIN users u ON p.owner_id = u.id
     LEFT JOIN property_images pi ON p.id = pi.property_id
     WHERE p.id = $1 AND p.status != 'deleted'
     GROUP BY p.id, u.name`,
    [id]
  );
  
  return (result.rows[0] as PropertyDetail) || null;
}

export async function findAllBasic(): Promise<PropertyListItem[]> {
  // A basic list for Phase 4. Phase 5 will introduce keyset pagination.
  const result = await query(
    `SELECT 
      p.id, p.title, p.city, p.locality, p.property_type, 
      p.bedrooms, p.bathrooms, p.area_sqft, p.price, p.listing_type, 
      p.status, p.created_at,
      (SELECT url FROM property_images WHERE property_id = p.id AND is_primary = true LIMIT 1) as primary_image_url
     FROM properties p
     WHERE p.status = 'active'
     ORDER BY p.created_at DESC
     LIMIT 50`
  );
  return result.rows as PropertyListItem[];
}

export async function update(
  id: string,
  data: Partial<Omit<PropertyDetail, 'id' | 'created_at' | 'updated_at' | 'status' | 'images' | 'owner_name' | 'owner_id'>>,
  newImages?: { url: string; is_primary: boolean; sort_order: number }[]
): Promise<void> {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // 1. Update property fields if any
    const fields = Object.keys(data);
    if (fields.length > 0) {
      const setClause = fields.map((f, i) => `${f} = $${i + 2}`).join(', ');
      const values = fields.map(f => (data as any)[f]);
      
      await client.query(
        `UPDATE properties SET ${setClause} WHERE id = $1`,
        [id, ...values]
      );
    }

    // 2. Insert new images if provided (simplistic append for now)
    // Note: For a full solution, we might need a way to delete specific images or re-set primary
    if (newImages && newImages.length > 0) {
      // If we are adding a new primary image, unset existing primary images
      if (newImages.some(img => img.is_primary)) {
        await client.query(`UPDATE property_images SET is_primary = false WHERE property_id = $1`, [id]);
      }

      const values: any[] = [];
      const placeholders = newImages.map((img, i) => {
        const offset = i * 4;
        values.push(id, img.url, img.is_primary, img.sort_order);
        return `($${offset + 1}, $${offset + 2}, $${offset + 3}, $${offset + 4})`;
      }).join(', ');

      await client.query(
        `INSERT INTO property_images (property_id, url, is_primary, sort_order)
         VALUES ${placeholders}`,
        values
      );
    }

    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

/**
 * Soft delete a property by setting its status to 'deleted'.
 * Why not hard delete?
 * - Preserves referential integrity (e.g. past inquiries).
 * - Prevents losing analytics/historical data.
 * - Allows easy restoration if the user deleted by mistake or an admin needs to review it.
 */
export async function softDelete(id: string): Promise<void> {
  await query(`UPDATE properties SET status = 'deleted' WHERE id = $1`, [id]);
}
