import { Router } from 'express';
import * as propertyController from '../controllers/property.controller';
import { validate, validateQuery } from '../middlewares/validate';
import { authenticate } from '../middlewares/auth';
import { checkOwnership } from '../middlewares/ownership';
import { upload } from '../middlewares/upload';
import { createPropertySchema, updatePropertySchema, propertyQuerySchema } from '../validators/property.validator';
import { createInquirySchema } from '../validators/inquiry.validator';
import * as inquiryController from '../controllers/inquiry.controller';

const router = Router();

// ... existing code ...

/**
 * @swagger
 * /properties/{propertyId}/inquiries:
 *   post:
 *     summary: Send an inquiry for a property
 *     tags: [Properties, Inquiries]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: propertyId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [message, contact_phone]
 *             properties:
 *               message:
 *                 type: string
 *                 minLength: 10
 *                 maxLength: 1000
 *               contact_phone:
 *                 type: string
 *     responses:
 *       201:
 *         description: Inquiry sent
 *       400:
 *         description: Cannot inquire own property / Validation error
 *       404:
 *         description: Property not found
 *       429:
 *         description: Rate limit / Duplicate inquiry
 */
router.post(
  '/:propertyId/inquiries',
  authenticate,
  validate(createInquirySchema),
  inquiryController.createInquiry
);

/**
 * @swagger
 * tags:
 *   name: Properties
 *   description: Property listing management
 */

/**
 * @swagger
 * /properties:
 *   post:
 *     summary: Create a new property listing
 *     tags: [Properties]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [title, description, city, locality, property_type, bedrooms, bathrooms, area_sqft, price, listing_type]
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               city:
 *                 type: string
 *               locality:
 *                 type: string
 *               property_type:
 *                 type: string
 *                 enum: [apartment, house, villa, plot, commercial, pg]
 *               bedrooms:
 *                 type: number
 *               bathrooms:
 *                 type: number
 *               area_sqft:
 *                 type: number
 *               price:
 *                 type: number
 *               listing_type:
 *                 type: string
 *                 enum: [rent, sale]
 *               images:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *     responses:
 *       201:
 *         description: Property created
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 */
router.post(
  '/',
  authenticate,
  upload.array('images', 10), // Allow up to 10 images
  validate(createPropertySchema),
  propertyController.createProperty
);

/**
 * @swagger
 * /properties:
 *   get:
 *     summary: Get properties with filters and pagination
 *     tags: [Properties]
 *     parameters:
 *       - in: query
 *         name: city
 *         schema:
 *           type: string
 *       - in: query
 *         name: min_price
 *         schema:
 *           type: number
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *       - in: query
 *         name: sort
 *         schema:
 *           type: string
 *           enum: [price_asc, price_desc, newest]
 *       - in: query
 *         name: limit
 *         schema:
 *           type: number
 *           default: 20
 *       - in: query
 *         name: cursor
 *         schema:
 *           type: string
 *           description: Base64 encoded cursor for keyset pagination
 *     responses:
 *       200:
 *         description: List of properties
 */
router.get('/', validateQuery(propertyQuerySchema), propertyController.getProperties);

/**
 * @swagger
 * /properties/{id}:
 *   get:
 *     summary: Get property details
 *     tags: [Properties]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Property details
 *       404:
 *         description: Property not found
 */
router.get('/:id', propertyController.getPropertyDetail);

/**
 * @swagger
 * /properties/{id}/similar:
 *   get:
 *     summary: Get similar properties
 *     tags: [Properties]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: List of similar properties
 *       404:
 *         description: Property not found
 */
router.get('/:id/similar', propertyController.getSimilarProperties);

/**
 * @swagger
 * /properties/{id}:
 *   put:
 *     summary: Update a property
 *     tags: [Properties]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: false
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               price:
 *                 type: number
 *               images:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *     responses:
 *       200:
 *         description: Property updated
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden (not the owner)
 *       404:
 *         description: Property not found
 */
router.put(
  '/:id',
  authenticate,
  checkOwnership('properties'),
  upload.array('images', 10),
  validate(updatePropertySchema),
  propertyController.updateProperty
);

/**
 * @swagger
 * /properties/{id}:
 *   delete:
 *     summary: Soft delete a property
 *     tags: [Properties]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Property deleted
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden (not the owner)
 *       404:
 *         description: Property not found
 */
router.delete(
  '/:id',
  authenticate,
  checkOwnership('properties'),
  propertyController.deleteProperty
);

export default router;
