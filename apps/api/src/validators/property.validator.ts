import { z } from 'zod';
import { PropertyType, ListingType } from '@souzavista/shared';

const propertyTypeEnum = z.nativeEnum(PropertyType, {
  errorMap: () => ({ message: 'Invalid property type' }),
});

const listingTypeEnum = z.nativeEnum(ListingType, {
  errorMap: () => ({ message: 'Invalid listing type' }),
});

export const createPropertySchema = z.object({
  title: z.string().trim().min(5, 'Title must be at least 5 characters').max(200, 'Title is too long'),
  description: z.string().trim().min(20, 'Description must be at least 20 characters'),
  city: z.string().trim().min(2, 'City is required').max(100),
  locality: z.string().trim().min(2, 'Locality is required').max(200),
  property_type: propertyTypeEnum,
  bedrooms: z.coerce.number().int().min(0, 'Bedrooms cannot be negative'),
  bathrooms: z.coerce.number().int().min(0, 'Bathrooms cannot be negative'),
  area_sqft: z.coerce.number().int().positive('Area must be positive'),
  price: z.coerce.number().int().positive('Price must be positive'),
  listing_type: listingTypeEnum,
});

export const updatePropertySchema = createPropertySchema.partial();

export const propertyQuerySchema = z.object({
  city: z.string().trim().optional(),
  property_type: propertyTypeEnum.optional(),
  listing_type: listingTypeEnum.optional(),
  min_price: z.coerce.number().int().min(0).optional(),
  max_price: z.coerce.number().int().min(0).optional(),
  bedrooms: z.coerce.number().int().min(0).optional(),
  search: z.string().trim().optional(),
  sort: z.enum(['price_asc', 'price_desc', 'newest']).optional().default('newest'),
  cursor: z.string().trim().optional(),
  limit: z.coerce.number().int().min(1).max(50).optional().default(20),
  owner_id: z.string().uuid().optional(),
});
