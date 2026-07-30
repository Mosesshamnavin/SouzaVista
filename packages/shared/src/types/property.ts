import { PropertyType, ListingType, PropertyStatus } from '../enums';

export interface Property {
  id: string;
  owner_id: string;
  title: string;
  description: string;
  city: string;
  locality: string;
  property_type: PropertyType;
  bedrooms: number;
  bathrooms: number;
  area_sqft: number;
  price: number;
  listing_type: ListingType;
  status: PropertyStatus;
  created_at: Date;
  updated_at: Date;
}

/** Slim version for list views — excludes heavy fields */
export interface PropertyListItem {
  id: string;
  title: string;
  city: string;
  locality: string;
  property_type: PropertyType;
  bedrooms: number;
  bathrooms: number;
  area_sqft: number;
  price: number;
  listing_type: ListingType;
  status: PropertyStatus;
  created_at: Date;
  primary_image_url: string | null;
}

export interface PropertyImage {
  id: string;
  property_id: string;
  url: string;
  is_primary: boolean;
  sort_order: number;
}

export interface PropertyDetail extends Property {
  images: PropertyImage[];
  owner_name: string;
}

export interface CreatePropertyInput {
  title: string;
  description: string;
  city: string;
  locality: string;
  property_type: PropertyType;
  bedrooms: number;
  bathrooms: number;
  area_sqft: number;
  price: number;
  listing_type: ListingType;
}

export interface UpdatePropertyInput extends Partial<CreatePropertyInput> {}

export interface PropertyFilters {
  city?: string;
  property_type?: PropertyType;
  listing_type?: ListingType;
  min_price?: number;
  max_price?: number;
  bedrooms?: number;
  search?: string;
  sort?: 'price_asc' | 'price_desc' | 'newest';
  cursor?: string;
  limit?: number;
}
