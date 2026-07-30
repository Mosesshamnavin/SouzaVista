import { Response } from 'express';
import { ApiResponse, PaginationMeta } from '@souzavista/shared';

/**
 * Standardized API response helpers.
 * Ensures every response has a consistent { success, data, message, error, meta } shape.
 */
export function sendSuccess<T>(res: Response, data: T, statusCode: number = 200, message?: string) {
  const response: ApiResponse<T> = {
    success: true,
    data,
    ...(message && { message }),
  };
  res.status(statusCode).json(response);
}

export function sendPaginated<T>(
  res: Response,
  data: T[],
  meta: PaginationMeta,
  statusCode: number = 200,
) {
  const response: ApiResponse<T[]> = {
    success: true,
    data,
    meta,
  };
  res.status(statusCode).json(response);
}

export function sendError(res: Response, error: string, statusCode: number = 500) {
  const response: ApiResponse = {
    success: false,
    error,
  };
  res.status(statusCode).json(response);
}
