import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import path from 'path';
import swaggerUi from 'swagger-ui-express';

import { env } from './config/env';
import { swaggerSpec } from './config/swagger';
import { errorHandler } from './middlewares/error-handler';
import { generalLimiter } from './config/rate-limit';
import routes from './routes';
import { closePool } from './config/database';
import fs from 'fs';

// ============================================
// Express App Setup
// ============================================
const app = express();

// --- Security Middleware ---
app.use(helmet({
  crossOriginResourcePolicy: false,
}));
app.use(
  cors({
    origin: env.CORS_ORIGIN,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  }),
);

// --- Request Parsing ---
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// --- Logging ---
app.use(morgan(env.isProd ? 'combined' : 'dev'));

// --- Rate Limiting ---
app.use('/api', generalLimiter);

// --- Static Files (uploads) ---
const uploadsDir = path.resolve(env.UPLOAD_DIR);
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}
app.use('/uploads', express.static(uploadsDir));

// --- API Documentation ---
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customCss: '.swagger-ui .topbar { display: none }',
  customSiteTitle: 'SouzaVista API Docs',
}));

// --- API Routes ---
app.use('/api', routes);

// --- Error Handler (must be last middleware) ---
app.use(errorHandler);

// ============================================
// Server Start
// ============================================
const server = app.listen(env.API_PORT, () => {
  console.info(`
  ╔═════════════════════════════════════════════╗
  ║             SouzaVista API Server           ║
  ║                                             ║
  ║  -> API:    http://localhost:${env.API_PORT}/api        ║
  ║  -> Docs:   http://localhost:${env.API_PORT}/api-docs   ║
  ║  -> Health: http://localhost:${env.API_PORT}/api/health ║
  ║  -> Env:    ${env.NODE_ENV.padEnd(28)}     ║
  ╚═════════════════════════════════════════════╝
  `);
});

// ============================================
// Graceful Shutdown
// ============================================
const shutdown = async (signal: string) => {
  console.info(`\n[${signal}] Shutting down gracefully...`);
  server.close(async () => {
    await closePool();
    console.info('Server closed.');
    process.exit(0);
  });

  // Force close after 10s
  setTimeout(() => {
    console.error('Forced shutdown after timeout');
    process.exit(1);
  }, 10000);
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

export default app;
