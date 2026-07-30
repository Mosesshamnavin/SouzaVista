import { Request, Response } from 'express';
import { asyncHandler } from '../utils/async-handler';
import { sendSuccess } from '../utils/response';
import * as authService from '../services/auth.service';

/**
 * Auth Controller — thin layer that parses requests and calls the service.
 * No business logic here.
 */

/**
 * POST /auth/register
 */
export const register = asyncHandler(async (req: Request, res: Response) => {
  const result = await authService.register(req.body);
  sendSuccess(res, result, 201, 'Registration successful');
});

/**
 * POST /auth/login
 */
export const login = asyncHandler(async (req: Request, res: Response) => {
  const result = await authService.login(req.body);
  sendSuccess(res, result, 200, 'Login successful');
});

/**
 * POST /auth/refresh
 */
export const refresh = asyncHandler(async (req: Request, res: Response) => {
  const { refreshToken } = req.body;
  const result = await authService.refresh(refreshToken);
  sendSuccess(res, result, 200, 'Token refreshed successfully');
});

/**
 * POST /auth/logout
 */
export const logout = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    res.status(401).json({ success: false, error: 'Authentication required' });
    return;
  }
  await authService.logout(req.user.userId);
  sendSuccess(res, null, 200, 'Logged out successfully');
});
