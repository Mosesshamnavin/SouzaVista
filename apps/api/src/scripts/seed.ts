import { pool } from '../config/database';
import { env } from '../config/env';
import dotenv from 'dotenv';
import path from 'path';

// Load env vars
dotenv.config({ path: path.resolve(__dirname, '../../../../.env') });

async function seed() {
  console.log('[START] Starting DB seed (Target: 50,000 properties)...');
  
  const client = await pool.connect();
  
  try {
    // 1. Create a dummy admin user if none exists
    let adminId;
    const userRes = await client.query(`SELECT id FROM users LIMIT 1`);
    if (userRes.rows.length === 0) {
      console.log('Creating dummy user...');
      const res = await client.query(`
        INSERT INTO users (name, email, password_hash, role)
        VALUES ('Seeder', 'seeder@souzavista.com', 'dummy_hash', 'admin')
        RETURNING id
      `);
      adminId = res.rows[0].id;
    } else {
      adminId = userRes.rows[0].id;
    }

    // 2. Check current count
    const countRes = await client.query('SELECT count(*) FROM properties');
    const currentCount = parseInt(countRes.rows[0].count);
    
    if (currentCount >= 50000) {
      console.log('[SKIP] DB already has 50k+ properties. Skipping seed.');
      return;
    }

    const toInsert = 50000 - currentCount;
    console.log(`Inserting ${toInsert} properties using generate_series()...`);
    console.time('Seed duration');

    // Use a single INSERT statement with generate_series to generate 50k rows in <1 second
    await client.query(`
      INSERT INTO properties (
        owner_id, title, description, city, locality, property_type,
        bedrooms, bathrooms, area_sqft, price, listing_type, status
      )
      SELECT 
        $1 as owner_id,
        'Property ' || i || ' in ' || (ARRAY['Mumbai', 'Delhi', 'Bangalore', 'Pune', 'Chennai'])[floor(random() * 5 + 1)::int] as title,
        'This is a wonderful property located in a prime neighborhood. Features luxury amenities, great views, and excellent connectivity. Property Ref: ' || i as description,
        (ARRAY['Mumbai', 'Delhi', 'Bangalore', 'Pune', 'Chennai'])[floor(random() * 5 + 1)::int] as city,
        'Locality ' || (i % 100) as locality,
        (ARRAY['apartment', 'house', 'villa', 'commercial'])[floor(random() * 4 + 1)::int]::property_type,
        floor(random() * 5 + 1)::smallint as bedrooms,
        floor(random() * 4 + 1)::smallint as bathrooms,
        floor(random() * 2000 + 500)::int as area_sqft,
        (floor(random() * 200) * 500000 + 5000000)::bigint as price, -- 50L to 10Cr
        (ARRAY['sale', 'rent'])[floor(random() * 2 + 1)::int]::listing_type,
        'active'::property_status
      FROM generate_series(1, $2) s(i)
    `, [adminId, toInsert]);

    console.timeEnd('Seed duration');
    console.log('[DONE] Seeding complete!');

  } catch (err) {
    console.error('[ERROR] Seeding failed:', err);
  } finally {
    client.release();
    await pool.end();
  }
}

seed();
