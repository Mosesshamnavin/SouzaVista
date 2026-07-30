// ============================================
// SouzaVista Frontend — Utility Functions
// ============================================

import { PropertyType, ListingType } from '@souzavista/shared';

/**
 * Format price for display.
 * e.g., 1500000 -> ₹15,00,000
 */
export function formatPrice(price: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(price);
}

/**
 * Format property type for display.
 * e.g., 'apartment' -> 'Apartment'
 */
export function formatPropertyType(type: PropertyType): string {
  const labels: Record<PropertyType, string> = {
    [PropertyType.APARTMENT]: 'Apartment',
    [PropertyType.HOUSE]: 'House',
    [PropertyType.VILLA]: 'Villa',
    [PropertyType.PLOT]: 'Plot',
    [PropertyType.COMMERCIAL]: 'Commercial',
    [PropertyType.PG]: 'PG / Co-living',
  };
  return labels[type] || type;
}

/**
 * Format listing type for display.
 */
export function formatListingType(type: ListingType): string {
  return type === ListingType.RENT ? 'For Rent' : 'For Sale';
}

/**
 * Format area for display.
 * e.g., 1500 -> '1,500 sq.ft.'
 */
export function formatArea(sqft: number): string {
  return `${sqft.toLocaleString('en-IN')} sq.ft.`;
}

/**
 * Format relative time.
 * e.g., '2 hours ago', '3 days ago'
 */
export function formatRelativeTime(date: Date | string): string {
  const now = new Date();
  const then = new Date(date);
  const diffMs = now.getTime() - then.getTime();
  const diffSecs = Math.floor(diffMs / 1000);
  const diffMins = Math.floor(diffSecs / 60);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffDays > 30) return then.toLocaleDateString('en-IN');
  if (diffDays > 0) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
  if (diffHours > 0) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
  if (diffMins > 0) return `${diffMins} min${diffMins > 1 ? 's' : ''} ago`;
  return 'Just now';
}

/**
 * Generate URL-friendly slug from text.
 */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
