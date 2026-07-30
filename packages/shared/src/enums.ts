// ============================================
// SouzaVista Shared Enums
// Used by both frontend and backend
// ============================================

export enum UserRole {
  USER = 'user',
  ADMIN = 'admin',
}

export enum PropertyType {
  APARTMENT = 'apartment',
  HOUSE = 'house',
  VILLA = 'villa',
  PLOT = 'plot',
  COMMERCIAL = 'commercial',
  PG = 'pg',
}

export enum ListingType {
  RENT = 'rent',
  SALE = 'sale',
}

export enum PropertyStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  DELETED = 'deleted',
}

export enum InquiryStatus {
  PENDING = 'pending',
  RESPONDED = 'responded',
  CLOSED = 'closed',
}
