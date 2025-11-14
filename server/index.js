require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');
const fs = require('fs');

// Import routes
const authRoutes = require('./routes/auth');
const categoryRoutes = require('./routes/categories');
const productRoutes = require('./routes/products');
const uploadRoutes = require('./routes/upload');
const reportRoutes = require('./routes/reports');

// Import database initialization
const initializeDatabase = require('./database/init');

const app = express();
const PORT = process.env.PORT || 3000;

// Security middleware
app.use(helmet());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.'
});
app.use('/api/', limiter);

// CORS configuration
app.use(cors({
  origin: process.env.NODE_ENV === 'production' 
    ? ['http://localhost:4200'] // Add your production URLs here
    : true,
  credentials: true
}));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Static files for uploads
const uploadPath = process.env.UPLOAD_PATH || './uploads';
if (!fs.existsSync(uploadPath)) {
  fs.mkdirSync(uploadPath, { recursive: true });
}
app.use('/uploads', express.static(path.join(__dirname, uploadPath)));

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/products', productRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/reports', reportRoutes);

// API documentation endpoint
app.get('/api', (req, res) => {
  res.json({
    message: 'Fullstack Assessment API',
    version: '1.0.0',
    endpoints: {
      auth: {
        'POST /api/auth/register': 'Register new user',
        'POST /api/auth/login': 'Login user',
        'GET /api/auth/profile': 'Get user profile',
        'PUT /api/auth/profile': 'Update user profile',
        'PUT /api/auth/change-password': 'Change password',
        'GET /api/auth/users': 'Get all users (paginated)',
        'DELETE /api/auth/users/:id': 'Delete user'
      },
      categories: {
        'GET /api/categories/public': 'Get all categories (public)',
        'GET /api/categories/public/select': 'Get categories for select dropdown (public)',
        'GET /api/categories/public/:id': 'Get category by ID (public)',
        'POST /api/categories': 'Create category (admin)',
        'GET /api/categories': 'Get all categories (admin)',
        'GET /api/categories/select': 'Get categories for select dropdown (admin)',
        'GET /api/categories/:id': 'Get category by ID (admin)',
        'PUT /api/categories/:id': 'Update category (admin)',
        'DELETE /api/categories/:id': 'Delete category (admin)'
      },
      products: {
        'GET /api/products/public': 'Get all products (public, paginated, searchable, sortable)',
        'GET /api/products/public/category/:categoryId': 'Get products by category (public)',
        'GET /api/products/public/:id': 'Get product by ID (public)',
        'POST /api/products': 'Create product (admin)',
        'GET /api/products': 'Get all products (admin, paginated, searchable, sortable)',
        'GET /api/products/category/:categoryId': 'Get products by category (admin)',
        'GET /api/products/:id': 'Get product by ID (admin)',
        'PUT /api/products/:id': 'Update product (admin)',
        'DELETE /api/products/:id': 'Delete product (admin)'
      },
      upload: {
        'GET /api/upload/template': 'Get CSV upload template',
        'POST /api/upload/products': 'Bulk upload products (CSV)',
        'POST /api/upload/products/async': 'Bulk upload products (async)'
      },
      reports: {
        'GET /api/reports/products': 'Generate product report (CSV/XLSX)',
        'GET /api/reports/products/async': 'Generate product report (async)',
        'GET /api/reports/status/:jobId': 'Get report generation status',
        'GET /api/reports/my-reports': 'Get all user reports',
        'GET /api/reports/download/:jobId': 'Download completed report',
        'GET /api/reports/analytics': 'Generate analytics reports',
        'GET /api/reports/queue/stats': 'Get queue statistics',
        'DELETE /api/reports/jobs/:jobId': 'Cancel report generation job'
      }
    }
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    message: 'Endpoint not found',
    path: req.originalUrl
  });
});

// Global error handler
app.use((error, req, res, next) => {
  console.error('Global error handler:', error);
  
  // Multer file upload errors
  if (error.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({
      message: 'File too large',
      maxSize: process.env.MAX_FILE_SIZE || '10MB'
    });
  }
  
  if (error.code === 'LIMIT_FILE_COUNT') {
    return res.status(400).json({
      message: 'Too many files uploaded'
    });
  }
  
  // JWT errors
  if (error.name === 'JsonWebTokenError') {
    return res.status(401).json({
      message: 'Invalid token'
    });
  }
  
  if (error.name === 'TokenExpiredError') {
    return res.status(401).json({
      message: 'Token expired'
    });
  }
  
  // Default error
  res.status(error.status || 500).json({
    message: error.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: error.stack })
  });
});

// Initialize database and start server
async function startServer() {
  try {
    console.log('Initializing database...');
    await initializeDatabase();
    console.log('Database initialized successfully!');
    
    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`📊 API Documentation: http://localhost:${PORT}/api`);
      console.log(`🏥 Health Check: http://localhost:${PORT}/health`);
      console.log(`📁 Uploads directory: ${uploadPath}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully...');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully...');
  process.exit(0);
});

startServer();
