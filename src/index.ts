import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import mongoSanitize from 'express-mongo-sanitize';
import xss from 'xss';
import morgan from 'morgan';
import swaggerUi from 'swagger-ui-express';

import { envConfig } from './config/env';
import { connectDatabase } from './config/database';
import logger from './config/logger';
import { swaggerSpec } from './docs/swagger';

// Middleware imports
import { requestIdMiddleware } from './middleware/requestId';
import { responseTimeMiddleware } from './middleware/responseTime';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';

// Route imports
import apiRoutes from './routes';
import healthRoutes from './routes/health';

const app = express();


// Security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", 'data:', 'https:'],
    },
  },
}));

// CORS configuration
const corsOptions = {
  origin: envConfig.CORS_ORIGINS.split(',').map(origin => origin.trim()),
  credentials: true,
  optionsSuccessStatus: 200,
};
app.use(cors(corsOptions));


// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Compression middleware
app.use(compression());

// Request ID middleware
app.use(requestIdMiddleware);

// Response time middleware
app.use(responseTimeMiddleware);

// HTTP request logging
if (envConfig.NODE_ENV === 'development') {
  app.use(morgan('combined', {
    stream: {
      write: (message: string) => logger.info(message.trim()),
    },
  }));
}

// Data sanitization middleware
app.use(mongoSanitize());
app.use((req, res, next) => {
  if (req.body) {
    req.body = JSON.parse(JSON.stringify(req.body), (key, value) => {
      if (typeof value === 'string') {
        return xss(value);
      }
      return value;
    });
  }
  next();
});

// Disable X-Powered-By header
app.disable('x-powered-by');

// Health routes at root level
app.use('/', healthRoutes);

// API routes
app.use('/api/v1', apiRoutes);

// Swagger documentation
app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  explorer: true,
  customCss: '.swagger-ui .topbar { display: none }',
  customSiteTitle: 'Employee API Documentation',
}));

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Employee API is running',
    version: '1.0.0',
    docs: '/docs',
    health: '/healthz',
    readiness: '/readiness',
  });
});

// 404 handler
app.use(notFoundHandler);

// Error handling middleware
app.use(errorHandler);

// Start server
const startServer = async (): Promise<void> => {
  try {
    // Connect to database
    await connectDatabase();

    // Start HTTP server
    const server = app.listen(envConfig.PORT, () => {
      logger.info(`🚀 Server running on port ${envConfig.PORT}`, {
        environment: envConfig.NODE_ENV,
        port: envConfig.PORT,
        docs: `http://localhost:${envConfig.PORT}/docs`,
      });
    });

    // Graceful shutdown
    const gracefulShutdown = (signal: string) => {
      logger.info(`Received ${signal}, shutting down gracefully`);
      server.close(() => {
        logger.info('HTTP server closed');
        process.exit(0);
      });
    };

    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));

  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
};

// Start the server only if not in test mode
if (process.env.NODE_ENV !== 'test') {
  startServer();
}

export default app;
export { startServer };
