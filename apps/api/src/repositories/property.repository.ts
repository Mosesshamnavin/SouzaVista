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

import { QueryBuilder } from '../utils/query-builder';

export async function findAll(filters: any): Promise<{ data: PropertyListItem[]; next_cursor: string | null }> {
  const { city, property_type, listing_type, min_price, max_price, bedrooms, search, sort, cursor, limit = 20, owner_id } = filters;

  const qb = new QueryBuilder(`
    SELECT 
      p.id, p.title, p.city, p.locality, p.property_type, 
      p.bedrooms, p.bathrooms, p.area_sqft, p.price, p.listing_type, 
      p.status, p.created_at,
      (SELECT url FROM property_images WHERE property_id = p.id AND is_primary = true LIMIT 1) as primary_image_url
    FROM properties p
  `);

  if (owner_id) {
    // If owner_id is provided, they can see their deleted properties too? 
    // Usually yes, or at least we don't strict filter by 'active' only if viewing own dashboard.
    // Let's just filter by owner_id and exclude deleted
    qb.whereRaw("p.status != 'deleted'");
    qb.where('p.owner_id = #', owner_id);
  } else {
    qb.whereRaw("p.status = 'active'");
  }

  // Filters
  qb.where('p.city = #', city);
  qb.where('p.property_type = #', property_type);
  qb.where('p.listing_type = #', listing_type);
  qb.where('p.price >= #', min_price);
  qb.where('p.price <= #', max_price);
  qb.where('p.bedrooms >= #', bedrooms);

  // Full-Text Search (GIN index)
  if (search) {
    // websearch_to_tsquery is safer for user input than plain to_tsquery
    qb.where("p.search_vector @@ websearch_to_tsquery('english', #)", search);
  }

  // Sorting & Keyset Pagination
  // Parse cursor if present
  let decodedCursor: any = null;
  if (cursor) {
    try {
      decodedCursor = JSON.parse(Buffer.from(cursor, 'base64').toString('utf-8'));
    } catch (e) {
      // Invalid cursor, ignore
    }
  }

  if (sort === 'price_asc') {
    if (decodedCursor) {
      qb.where('(p.price, p.id) > (#, #)', decodedCursor.price);
      // Wait, QueryBuilder needs to handle multiple params per # if we do it this way, 
      // or we can just write it out. The QueryBuilder I wrote replaces `#` with `$N` sequentially.
      // So `(p.price, p.id) > (#, #)` becomes `(p.price, p.id) > ($1, $2)` which is perfect.
      // Ah, wait. QueryBuilder's `where` takes ONE value. Let me adjust to use whereRaw with manual params or update QueryBuilder.
      // Let's just use whereRaw for the cursor to be safe, since it needs two params.
    }
  }

  // To keep it simple and safe, I will pass multiple values by calling `.where()` multiple times if needed, 
  // but row-value comparison `(A, B) > (valA, valB)` is cleanest. I will adjust the QueryBuilder logic directly in the repo for the cursor.

  let orderClause = 'p.created_at DESC, p.id DESC';
  
  if (sort === 'price_asc') {
    orderClause = 'p.price ASC, p.id ASC';
    if (decodedCursor) {
      // Row-value comparison for keyset pagination
      const { text, params } = qb.build();
      const pIndex = params.length + 1;
      const idIndex = params.length + 2;
      qb.whereRaw(`(p.price, p.id) > ($${pIndex}, $${idIndex})`);
      // Hack to push params since whereRaw doesn't:
      (qb as any).params.push(decodedCursor.price, decodedCursor.id);
    }
  } else if (sort === 'price_desc') {
    orderClause = 'p.price DESC, p.id DESC';
    if (decodedCursor) {
      const { params } = qb.build();
      const pIndex = params.length + 1;
      const idIndex = params.length + 2;
      qb.whereRaw(`(p.price, p.id) < ($${pIndex}, $${idIndex})`);
      (qb as any).params.push(decodedCursor.price, decodedCursor.id);
    }
  } else {
    // newest
    if (decodedCursor) {
      const { params } = qb.build();
      const pIndex = params.length + 1;
      const idIndex = params.length + 2;
      qb.whereRaw(`(p.created_at, p.id) < ($${pIndex}::timestamptz, $${idIndex})`);
      (qb as any).params.push(decodedCursor.created_at, decodedCursor.id);
    }
  }

  qb.orderBy(orderClause);
  qb.limit(limit + 1); // Fetch one extra to know if there's a next page

  const { text, params } = qb.build();
  const result = await query(text, params);

  const rows = result.rows as PropertyListItem[];
  const hasMore = rows.length > limit;
  
  if (hasMore) {
    rows.pop(); // Remove the extra row
  }

  // Generate next cursor
  let next_cursor = null;
  if (hasMore && rows.length > 0) {
    const lastRow = rows[rows.length - 1];
    const cursorData = {
      id: lastRow.id,
      price: lastRow.price,
      created_at: lastRow.created_at,
    };
    next_cursor = Buffer.from(JSON.stringify(cursorData)).toString('base64');
  }

  return { data: rows, next_cursor };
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

/**
 * Find similar properties based on city, property_type, and listing_type.
 * Orders by price proximity to the target property.
 */
export async function findSimilar(
  propertyId: string,
  targetCity: string,
  targetPropertyType: string,
  targetListingType: string,
  targetPrice: number,
  limit: number = 3
): Promise<PropertyListItem[]> {
  const result = await query(
    `SELECT 
      p.id, p.title, p.city, p.locality, p.property_type, 
      p.bedrooms, p.bathrooms, p.area_sqft, p.price, p.listing_type, 
      p.status, p.created_at,
      (SELECT url FROM property_images WHERE property_id = p.id AND is_primary = true LIMIT 1) as primary_image_url
     FROM properties p
     WHERE p.status = 'active'
       AND p.id != $1
       AND p.city = $2
       AND p.property_type = $3
       AND p.listing_type = $4
     ORDER BY ABS(p.price - $5) ASC
     LIMIT $6`,
    [propertyId, targetCity, targetPropertyType, targetListingType, targetPrice, limit]
  );
  
  return result.rows as PropertyListItem[];
}
