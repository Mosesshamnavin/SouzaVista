import { pool } from '../config/database';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../../../../.env') });

async function analyze() {
  const client = await pool.connect();
  try {
    console.log('[INFO] Running EXPLAIN ANALYZE on complex filter query (50k rows)...\n');

    // 1. Complex Filter: City + Type + Price (Uses Composite Index)
    const res1 = await client.query(`
      EXPLAIN ANALYZE 
      SELECT id, title, price FROM properties
      WHERE city = 'Mumbai' 
        AND property_type = 'apartment'
        AND price BETWEEN 10000000 AND 50000000
        AND status = 'active'
      ORDER BY price ASC, id ASC
      LIMIT 20
    `);
    
    console.log('--- TEST 1: Composite Index (city, property_type, price) ---');
    console.log(res1.rows.map(r => r['QUERY PLAN']).join('\n'));
    console.log('\n');

    // 2. Full Text Search: GIN Index
    const res2 = await client.query(`
      EXPLAIN ANALYZE 
      SELECT id, title, locality FROM properties
      WHERE search_vector @@ websearch_to_tsquery('english', 'luxury pool')
        AND status = 'active'
    `);

    console.log('--- TEST 2: GIN Full-Text Search (search_vector) ---');
    console.log(res2.rows.map(r => r['QUERY PLAN']).join('\n'));
    console.log('\n');

    // 3. Keyset Pagination vs OFFSET
    console.log('--- TEST 3: Keyset Pagination vs OFFSET (Deep page) ---');
    const res3a = await client.query(`
      EXPLAIN ANALYZE 
      SELECT id FROM properties
      WHERE status = 'active'
      ORDER BY price ASC, id ASC
      LIMIT 20 OFFSET 40000
    `);
    console.log('OFFSET (Notice the sequential scan or huge index scan):');
    console.log(res3a.rows.map(r => r['QUERY PLAN']).join('\n'));
    
    console.log('\nKEYSET (Notice the fast index scan starting at the exact value):');
    const res3b = await client.query(`
      EXPLAIN ANALYZE 
      SELECT id FROM properties
      WHERE status = 'active'
        AND (price, id) > (85000000, '00000000-0000-0000-0000-000000000000'::uuid)
      ORDER BY price ASC, id ASC
      LIMIT 20
    `);
    console.log(res3b.rows.map(r => r['QUERY PLAN']).join('\n'));

  } catch (err) {
    console.error(err);
  } finally {
    client.release();
    await pool.end();
  }
}

analyze();
