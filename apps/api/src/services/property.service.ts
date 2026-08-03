import { CreatePropertyInput, UpdatePropertyInput } from '@souzavista/shared';
import * as propertyRepo from '../repositories/property.repository';
import { AppError } from '../middlewares/error-handler';
import { env } from '../config/env';

/**
 * Property Service — business logic for properties.
 */

export async function createProperty(
  userId: string,
  data: CreatePropertyInput,
  files?: Express.Multer.File[]
) {
  // Format images for the repository
  const images = (files || []).map((file, index) => {
    // Determine the URL depending on the environment (local disk vs S3)
    const url = env.isProd && env.UPLOAD_DIR.includes('s3') // naive check for S3 demo purposes
      ? (file as any).location // if using multer-s3, it adds 'location'
      : `/uploads/${file.filename}`;

    return {
      url,
      is_primary: index === 0, // First uploaded image is primary by default
      sort_order: index,
    };
  });

  const propertyId = await propertyRepo.create(
    {
      ...data,
      owner_id: userId,
    },
    images
  );

  return await propertyRepo.findById(propertyId);
}

export async function getProperties(filters: any) {
  return await propertyRepo.findAll(filters);
}

export async function getPropertyDetail(id: string) {
  const property = await propertyRepo.findById(id);
  if (!property) {
    throw new AppError('Property not found', 404);
  }
  return property;
}

export async function getSimilarProperties(id: string) {
  const property = await propertyRepo.findById(id);
  if (!property) {
    throw new AppError('Property not found', 404);
  }

  return await propertyRepo.findSimilar(
    id,
    property.city,
    property.property_type,
    property.listing_type,
    property.price,
    3 // limit to 3 similar properties
  );
}

export async function updateProperty(
  id: string,
  data: UpdatePropertyInput,
  files?: Express.Multer.File[]
) {
  // Check if property exists (ownership is checked by middleware)
  const property = await propertyRepo.findById(id);
  if (!property) {
    throw new AppError('Property not found', 404);
  }

  // Format new images if any
  const newImages = (files || []).map((file, index) => {
    const url = `/uploads/${file.filename}`;
    return {
      url,
      is_primary: false, // Don't override primary automatically on update unless specified
      sort_order: (property.images.length || 0) + index,
    };
  });

  await propertyRepo.update(id, data, newImages);
  
  return await propertyRepo.findById(id);
}

export async function deleteProperty(id: string) {
  // Ownership is checked by middleware
  const property = await propertyRepo.findById(id);
  if (!property) {
    throw new AppError('Property not found', 404);
  }

  await propertyRepo.softDelete(id);
}
