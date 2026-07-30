import { Request, Response, NextFunction } from 'express';
import { env } from '../config/env';

/**
 * Centralized error handler middleware.
 *
 * - In dev: returns full error details including stack trace
 * - In prod: returns generic message, no stack trace (security)
 *
 * All unhandled errors should bubble up to this handler via next(err).
 */
export function errorHandler(
  err: Error & { statusCode?: number; code?: string },
  _req: Request,
  res: Response,
  _next: NextFunction,
) {
  const statusCode = err.statusCode || 500;
  const message = statusCode === 500 && env.isProd ? 'Internal server error' : err.message;

  console.error(`[ERROR] ${statusCode} — ${err.message}`, env.isDev ? err.stack : '');

  res.status(statusCode).json({
    success: false,
    error: message,
    ...(env.isDev && { stack: err.stack }),
  });
}

/**
 * Custom AppError for controlled error throwing.
 */
export class AppError extends Error {
  statusCode: number;
  code?: string;

  constructor(message: string, statusCode: number, code?: string) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    Object.setPrototypeOf(this, AppError.prototype);
  }
}
