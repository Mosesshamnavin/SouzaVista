import { Request, Response } from 'express';
import { asyncHandler } from '../utils/async-handler';
import { sendSuccess } from '../utils/response';
import * as inquiryService from '../services/inquiry.service';

export const createInquiry = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    res.status(401).json({ success: false, error: 'Authentication required' });
    return;
  }

  const result = await inquiryService.createInquiry({
    property_id: req.params.propertyId as string,
    user_id: req.user.userId,
    message: req.body.message,
    contact_phone: req.body.contact_phone,
  });

  sendSuccess(res, result, 201, 'Inquiry sent successfully');
});

export const getInquiries = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    res.status(401).json({ success: false, error: 'Authentication required' });
    return;
  }

  const result = await inquiryService.getInquiries(req.user.userId, req.user.role);
  sendSuccess(res, result);
});
