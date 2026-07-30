import { InquiryStatus } from '../enums';

export interface Inquiry {
  id: string;
  property_id: string;
  user_id: string;
  message: string;
  contact_phone: string;
  status: InquiryStatus;
  created_at: Date;
}

export interface CreateInquiryInput {
  message: string;
  contact_phone: string;
  /** Honeypot field — must be empty, bots will fill it */
  website?: string;
}
