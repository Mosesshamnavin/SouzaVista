import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { env } from '../config/env';
import { AppError } from '../middlewares/error-handler';
import * as userRepo from '../repositories/user.repository';
import { JwtPayload, User } from '@souzavista/shared';

/**
 * Auth Service — business logic for authentication.
 *
 * Key security decisions documented inline.
 */

/**
 * Strip password_hash from user object before sending to client.
 */
function sanitizeUser(user: { password_hash: string; [key: string]: unknown }): Omit<typeof user, 'password_hash'> {
  const { password_hash: _, ...safe } = user;
  return safe;
}

/**
 * Hash a refresh token for storage.
 * We store SHA-256 hashes, not raw tokens, so a DB breach doesn't
 * expose usable tokens.
 */
function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

/**
 * Generate JWT access token (short-lived).
 */
function generateAccessToken(user: User): string {
  const payload: JwtPayload = {
    userId: user.id,
    email: user.email,
    role: user.role,
  };
  return jwt.sign(payload, env.JWT_ACCESS_SECRET, {
    expiresIn: env.JWT_ACCESS_EXPIRES_IN,
  } as jwt.SignOptions);
}

/**
 * Generate a cryptographically random refresh token (long-lived).
 * This is NOT a JWT — it's a random string stored (hashed) in the DB.
 */
function generateRefreshToken(): string {
  return crypto.randomBytes(40).toString('hex');
}

/**
 * Parse duration string (e.g. '7d', '24h') to milliseconds.
 */
function parseDuration(duration: string): number {
  const match = duration.match(/^(\d+)([smhd])$/);
  if (!match) return 7 * 24 * 60 * 60 * 1000; // default 7 days
  const value = parseInt(match[1]);
  const unit = match[2];
  const multipliers: Record<string, number> = {
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
  };
  return value * (multipliers[unit] || 1000);
}

// ============================================
// Public API
// ============================================

/**
 * Register a new user.
 *
 * bcrypt cost factor: 12
 * - Cost 10: ~10 hashes/sec — too fast, brute-forceable on modern GPUs
 * - Cost 12: ~2-3 hashes/sec — good balance of security vs. latency (~250ms)
 * - Cost 14: ~0.5 hashes/sec — too slow for user-facing registration
 *
 * We chose 12 because it makes each password guess take ~250ms,
 * meaning a brute-force attack of 1M guesses would take ~70 hours
 * on a single core. Combined with rate limiting, this is strong
 * enough for a production application.
 */
export async function register(input: {
  name: string;
  email: string;
  password: string;
  phone?: string;
}) {
  // Check if email already exists
  const existing = await userRepo.findByEmail(input.email);
  if (existing) {
    throw new AppError('Email already registered', 409);
  }

  // Hash password with bcrypt (cost factor 12)
  const BCRYPT_COST_FACTOR = 12;
  const password_hash = await bcrypt.hash(input.password, BCRYPT_COST_FACTOR);

  // Create user
  const user = await userRepo.create({
    name: input.name,
    email: input.email,
    password_hash,
    phone: input.phone,
  });

  // Generate tokens
  const safeUser = sanitizeUser(user) as User;
  const accessToken = generateAccessToken(safeUser);
  const refreshToken = generateRefreshToken();

  // Store refresh token hash in DB
  const tokenHash = hashToken(refreshToken);
  const expiresAt = new Date(Date.now() + parseDuration(env.JWT_REFRESH_EXPIRES_IN));
  await userRepo.createRefreshToken({
    user_id: user.id,
    token_hash: tokenHash,
    expires_at: expiresAt,
  });

  return {
    user: safeUser,
    accessToken,
    refreshToken,
  };
}

/**
 * Login with email + password.
 */
export async function login(input: { email: string; password: string }) {
  const user = await userRepo.findByEmail(input.email);
  if (!user) {
    // Use generic message to prevent email enumeration
    throw new AppError('Invalid email or password', 401);
  }

  const isValidPassword = await bcrypt.compare(input.password, user.password_hash);
  if (!isValidPassword) {
    throw new AppError('Invalid email or password', 401);
  }

  // Generate tokens
  const safeUser = sanitizeUser(user) as User;
  const accessToken = generateAccessToken(safeUser);
  const refreshToken = generateRefreshToken();

  // Store refresh token hash
  const tokenHash = hashToken(refreshToken);
  const expiresAt = new Date(Date.now() + parseDuration(env.JWT_REFRESH_EXPIRES_IN));
  await userRepo.createRefreshToken({
    user_id: user.id,
    token_hash: tokenHash,
    expires_at: expiresAt,
  });

  return {
    user: safeUser,
    accessToken,
    refreshToken,
  };
}

/**
 * Refresh an access token using a valid refresh token.
 *
 * ROTATION: The old refresh token is revoked and a new one is issued.
 *
 * Why rotation matters:
 * - If a refresh token is stolen (e.g., XSS, network sniff), the attacker
 *   can use it to get new access tokens indefinitely.
 * - With rotation, the moment the legitimate user refreshes, the old token
 *   is revoked. If the attacker tries to use the stolen (now-revoked) token,
 *   it fails — AND we can detect the breach (revoked token was used).
 * - Without rotation, a stolen refresh token is valid until it expires (7 days).
 */
export async function refresh(refreshToken: string) {
  const tokenHash = hashToken(refreshToken);
  const storedToken = await userRepo.findRefreshToken(tokenHash);

  if (!storedToken) {
    throw new AppError('Invalid or expired refresh token', 401);
  }

  // Revoke the old refresh token (rotation)
  await userRepo.revokeRefreshToken(tokenHash);

  // Get the user
  const user = await userRepo.findById(storedToken.user_id);
  if (!user) {
    throw new AppError('User not found', 401);
  }

  // Issue new token pair
  const safeUser = sanitizeUser(user) as User;
  const newAccessToken = generateAccessToken(safeUser);
  const newRefreshToken = generateRefreshToken();

  // Store new refresh token hash
  const newTokenHash = hashToken(newRefreshToken);
  const expiresAt = new Date(Date.now() + parseDuration(env.JWT_REFRESH_EXPIRES_IN));
  await userRepo.createRefreshToken({
    user_id: user.id,
    token_hash: newTokenHash,
    expires_at: expiresAt,
  });

  return {
    user: safeUser,
    accessToken: newAccessToken,
    refreshToken: newRefreshToken,
  };
}

/**
 * Logout — revoke ALL refresh tokens for the user.
 * This ensures the user is logged out on all devices.
 */
export async function logout(userId: string) {
  await userRepo.revokeAllUserTokens(userId);
}
