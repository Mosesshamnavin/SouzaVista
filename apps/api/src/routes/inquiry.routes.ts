import { Router } from 'express';
import * as inquiryController from '../controllers/inquiry.controller';
import { authenticate } from '../middlewares/auth';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Inquiries
 *   description: Property inquiries and leads
 */

/**
 * @swagger
 * /inquiries:
 *   get:
 *     summary: Get all inquiries (sent and received)
 *     tags: [Inquiries]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of inquiries
 *       401:
 *         description: Unauthorized
 */
router.get('/', authenticate, inquiryController.getInquiries);

export default router;
