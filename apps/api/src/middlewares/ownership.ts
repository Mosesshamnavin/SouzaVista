import { Request, Response, NextFunction } from 'express';
import { AppError } from './error-handler';
import { query } from '../config/database';

/**
 * Ownership middleware factory.
 * Verifies that the authenticated user owns the resource being modified.
 *
 * @param table - The database table name to check against
 * @param paramName - The route parameter name containing the resource ID (default: 'id')
 * @param ownerColumn - The column name for the owner's user ID (default: 'owner_id')
 *
 * Usage: router.put('/properties/:id', authenticate, checkOwnership('properties'), controller)
 */
export function checkOwnership(
  table: string,
  paramName: string = 'id',
  ownerColumn: string = 'owner_id',
) {
  // Whitelist allowed table names to prevent SQL injection
  const allowedTables = ['properties', 'inquiries'];
  if (!allowedTables.includes(table)) {
    throw new Error(`checkOwnership: table "${table}" is not in the allowed list`);
  }

  return async (req: Request, _res: Response, next: NextFunction) => {
    try {
      if (!req.user) {
        throw new AppError('Authentication required', 401);
      }

      const resourceId = req.params[paramName];
      if (!resourceId) {
        throw new AppError('Resource ID is required', 400);
      }

      const result = await query(
        `SELECT ${ownerColumn} FROM ${table} WHERE id = $1`,
        [resourceId],
      );

      if (result.rows.length === 0) {
        throw new AppError('Resource not found', 404);
      }

      const ownerId = result.rows[0][ownerColumn];
      if (ownerId !== req.user.userId) {
        throw new AppError('You do not have permission to modify this resource', 403);
      }

      next();
    } catch (err) {
      next(err);
    }
  };
}
