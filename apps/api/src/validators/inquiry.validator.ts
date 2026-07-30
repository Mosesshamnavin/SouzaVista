import { z } from 'zod';

export const createInquirySchema = z.object({
  message: z.string().trim().min(10, 'Message must be at least 10 characters').max(1000, 'Message is too long'),
  contact_phone: z.string().trim().min(10, 'Phone must be at least 10 digits').max(20),
});
