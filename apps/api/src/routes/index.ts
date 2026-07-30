import { Router } from 'express';
import authRoutes from './auth.routes';

const router = Router();

/**
 * @swagger
 * /health:
 *   get:
 *     summary: Health check
 *     tags: [System]
 *     responses:
 *       200:
 *         description: API is healthy
 */
router.get('/health', (_req, res) => {
  res.json({
    success: true,
    data: {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    },
  });
});

// Auth routes
router.use('/auth', authRoutes);

// Property routes
import propertyRoutes from './property.routes';
router.use('/properties', propertyRoutes);

// Inquiry routes
import inquiryRoutes from './inquiry.routes';
router.use('/inquiries', inquiryRoutes);

export default router;
