import { query } from '../config/database';

export async function create(data: {
  property_id: string;
  user_id: string;
  message: string;
  contact_phone: string;
}) {
  const result = await query(
    `INSERT INTO inquiries (property_id, user_id, message, contact_phone)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [data.property_id, data.user_id, data.message, data.contact_phone]
  );
  return result.rows[0];
}

export async function findRecentByPropertyAndUser(propertyId: string, userId: string, hours: number) {
  const result = await query(
    `SELECT id FROM inquiries
     WHERE property_id = $1 AND user_id = $2
     AND created_at > NOW() - INTERVAL '1 hour' * $3`,
    [propertyId, userId, hours]
  );
  return result.rows;
}

export async function countRecentByUser(userId: string, hours: number) {
  const result = await query(
    `SELECT count(*) FROM inquiries
     WHERE user_id = $1
     AND created_at > NOW() - INTERVAL '1 hour' * $2`,
    [userId, hours]
  );
  return parseInt(result.rows[0].count, 10);
}

export async function findAllForOwner(ownerId: string) {
  const result = await query(
    `SELECT i.*, p.title as property_title, u.name as user_name, u.email as user_email
     FROM inquiries i
     JOIN properties p ON i.property_id = p.id
     JOIN users u ON i.user_id = u.id
     WHERE p.owner_id = $1
     ORDER BY i.created_at DESC`,
    [ownerId]
  );
  return result.rows;
}

export async function findAllForUser(userId: string) {
  const result = await query(
    `SELECT i.*, p.title as property_title
     FROM inquiries i
     JOIN properties p ON i.property_id = p.id
     WHERE i.user_id = $1
     ORDER BY i.created_at DESC`,
    [userId]
  );
  return result.rows;
}
