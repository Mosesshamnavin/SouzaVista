import swaggerJsdoc from 'swagger-jsdoc';
import { env } from './env';

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'SouzaVista API',
      version: '1.0.0',
      description:
        'Production-grade real-estate listing platform API. Browse properties, manage listings, and handle inquiries.',
      contact: {
        name: 'SouzaVista Team',
      },
    },
    servers: [
      {
        url: `http://localhost:${env.API_PORT}/api`,
        description: 'Development server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Enter your JWT access token',
        },
      },
    },
  },
  apis: ['./src/routes/*.ts', './src/routes/**/*.ts'],
};

export const swaggerSpec = swaggerJsdoc(options);
