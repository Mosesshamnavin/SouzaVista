import * as inquiryRepo from '../repositories/inquiry.repository';
import * as propertyRepo from '../repositories/property.repository';
import { AppError } from '../middlewares/error-handler';

export async function createInquiry(data: {
  property_id: string;
  user_id: string;
  message: string;
  contact_phone: string;
}) {
  // 1. Check if property exists and is active
  const property = await propertyRepo.findById(data.property_id);
  if (!property || property.status !== 'active') {
    throw new AppError('Property not found or not active', 404);
  }

  // 2. Prevent inquiring on own property
  if (property.owner_id === data.user_id) {
    throw new AppError('You cannot inquire about your own property', 400);
  }

  // 3. Duplicate check: 24-hour window
  const recentDuplicates = await inquiryRepo.findRecentByPropertyAndUser(data.property_id, data.user_id, 24);
  if (recentDuplicates.length > 0) {
    throw new AppError('You have already inquired about this property in the last 24 hours', 429);
  }

  // 4. Rate limiting: Max 5 inquiries per day per user (prevent spam)
  const dailyCount = await inquiryRepo.countRecentByUser(data.user_id, 24);
  if (dailyCount >= 5) {
    throw new AppError('You have reached your daily limit of 5 inquiries', 429);
  }

  return await inquiryRepo.create(data);
}

export async function getInquiries(userId: string, role: string) {
  // If user is just a user, they see what they sent.
  // Wait, the prompt says "Owners view their leads, Users view their sent inquiries".
  // A user can be both. We'll return both lists.
  
  const sent = await inquiryRepo.findAllForUser(userId);
  const received = await inquiryRepo.findAllForOwner(userId);

  return {
    sent,
    received
  };
}
