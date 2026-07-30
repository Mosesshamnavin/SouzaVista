import rateLimit from 'express-rate-limit';

/**
 * General API rate limiter.
 * 100 requests per 15 minutes per IP.
 */
export const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: 'Too many requests, please try again later.',
  },
});

/**
 * Auth rate limiter (login/register).
 * 10 attempts per 15 minutes per IP — protects against brute force.
 *
 * Why 10? Login attempts are infrequent for legitimate users.
 * A brute-force attack tries thousands; 10 is generous for real use
 * but stops automated attacks immediately.
 */
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: 'Too many authentication attempts, please try again later.',
  },
});

/**
 * Inquiry rate limiter.
 * 5 inquiries per hour per IP — prevents spam.
 */
export const inquiryLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: 'Too many inquiries, please try again later.',
  },
});
