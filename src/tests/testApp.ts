import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import mongoSanitize from 'express-mongo-sanitize';

// Import middleware
import { requestIdMiddleware } from '../middleware/requestId';
import { responseTimeMiddleware } from '../middleware/responseTime';
import { errorHandler, notFoundHandler } from '../middleware/errorHandler';

// Import routes
import apiRoutes from '../routes';
import healthRoutes from '../routes/health';

// Create Express app
const app = express();


// Security middleware
app.use(helmet());
app.use(mongoSanitize());

// CORS
app.use(cors({
  origin: process.env.CORS_ORIGINS?.split(',') || ['http://localhost:3000'],
  credentials: true,
}));


// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Compression
app.use(compression());

// Custom middleware
app.use(requestIdMiddleware);
app.use(responseTimeMiddleware);

// Disable X-Powered-By header
app.disable('x-powered-by');

// Health routes at root level
app.use('/', healthRoutes);

// API routes
app.use('/api/v1', apiRoutes);

// Error handling
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
