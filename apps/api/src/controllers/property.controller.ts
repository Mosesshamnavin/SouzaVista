import { Request, Response } from 'express';
import { asyncHandler } from '../utils/async-handler';
import { sendSuccess } from '../utils/response';
import * as propertyService from '../services/property.service';

/**
 * Property Controller
 */

export const createProperty = asyncHandler(async (req: Request, res: Response) => {
  // Check if req.user exists (set by auth middleware)
  if (!req.user) {
    res.status(401).json({ success: false, error: 'Authentication required' });
    return;
  }
  
  // files are attached by multer
  const files = req.files as Express.Multer.File[];
  
  const result = await propertyService.createProperty(req.user.userId, req.body, files);
  sendSuccess(res, result, 201, 'Property created successfully');
});

export const getProperties = asyncHandler(async (req: Request, res: Response) => {
  const result = await propertyService.getProperties(req.query);
  sendSuccess(res, result);
});

export const getPropertyDetail = asyncHandler(async (req: Request, res: Response) => {
  const result = await propertyService.getPropertyDetail(req.params.id as string);
  sendSuccess(res, result);
});

export const getSimilarProperties = asyncHandler(async (req: Request, res: Response) => {
  const result = await propertyService.getSimilarProperties(req.params.id as string);
  sendSuccess(res, result);
});

export const updateProperty = asyncHandler(async (req: Request, res: Response) => {
  // Ownership is checked by middleware, so we can just update
  const files = req.files as Express.Multer.File[];
  const result = await propertyService.updateProperty(req.params.id as string, req.body, files);
  sendSuccess(res, result, 200, 'Property updated successfully');
});

export const deleteProperty = asyncHandler(async (req: Request, res: Response) => {
  // Ownership is checked by middleware
  await propertyService.deleteProperty(req.params.id as string);
  sendSuccess(res, null, 200, 'Property deleted successfully');
});
