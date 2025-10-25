import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

// Import routes
import districtsRouter from './routes/districts.js';
import statesRouter from './routes/states.js';
import adminRouter from './routes/admin.js';

// Import middleware
import { apiLimiter, searchLimiter } from './middleware/rateLimit.js';
import { requestLogger, errorLogger } from './middleware/logger.js';
import { securityConfig, corsConfig, validateInput, requestSizeLimit } from './middleware/security.js';

// Load environment variables
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/mgnrega';

// Database connection
mongoose.connect(MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => {
  console.log('Connected to MongoDB');
})
.catch((error) => {
  console.error('MongoDB connection error:', error);
  process.exit(1);
});

// Middleware
app.use(securityConfig);
app.use(cors(corsConfig));

app.use(compression());
app.use(requestSizeLimit);
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(validateInput);

// Logging
app.use(requestLogger);

// Rate limiting
app.use('/api/', apiLimiter);
app.use('/api/districts/search', searchLimiter);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    version: process.env.npm_package_version || '1.0.0'
  });
});

// API routes
app.use('/api/districts', districtsRouter);
app.use('/api/states', statesRouter);
app.use('/api/admin', adminRouter);

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'MGNREGA Data API',
    version: '1.0.0',
    endpoints: {
      health: '/health',
      districts: '/api/districts',
      states: '/api/states',
      docs: '/api/docs'
    }
  });
});

// API documentation endpoint
app.get('/api/docs', (req, res) => {
  res.json({
    title: 'MGNREGA Data API Documentation',
    version: '1.0.0',
    description: 'API for accessing MGNREGA district and state performance data',
    endpoints: {
      districts: {
        'GET /api/districts': 'Get all districts',
        'GET /api/districts/search?q=query': 'Search districts',
        'GET /api/districts/:districtCode/performance': 'Get district performance',
        'GET /api/districts/:districtCode/compare': 'Compare district with state average'
      },
      states: {
        'GET /api/states': 'Get all states',
        'GET /api/states/:stateCode/performance': 'Get state performance',
        'GET /api/states/:stateCode/top-districts': 'Get top performing districts in state'
      }
    },
    parameters: {
      year: 'Filter by year (optional)',
      months: 'Number of months to return (default: 12)',
      limit: 'Number of results to return (default: 50)',
      q: 'Search query for districts'
    }
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint not found',
    availableEndpoints: [
      'GET /health',
      'GET /api/docs',
      'GET /api/districts',
      'GET /api/states'
    ]
  });
});

// Error handling
app.use(errorLogger);
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  
  res.status(err.status || 500).json({
    success: false,
    message: process.env.NODE_ENV === 'production' 
      ? 'Internal server error' 
      : err.message,
    ...(process.env.NODE_ENV !== 'production' && { stack: err.stack })
  });
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully');
  mongoose.connection.close(() => {
    console.log('MongoDB connection closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully');
  mongoose.connection.close(() => {
    console.log('MongoDB connection closed');
    process.exit(0);
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`MGNREGA API server running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`MongoDB: ${MONGODB_URI}`);
  console.log(`Health check: http://localhost:${PORT}/health`);
});

export default app;