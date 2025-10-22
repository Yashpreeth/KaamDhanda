import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import sequelize from './config/database.js';
import authRoutes from './routes/auth.js';
import profileRoutes from './routes/userProfile.js';
import resumeRoutes from './routes/profile.js';
import jobRoutes from './routes/jobs.js';
import companyRoutes from './routes/companyRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import reviewRoutes from './routes/reviewRoutes.js';

// Load environment variables
dotenv.config();

const app = express();

// Middleware
app.use(cors({
  origin: ['http://localhost:3000', 'http://127.0.0.1:3000', 'http://localhost:5000', 'http://127.0.0.1:5000'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Accept', 'Content-Length'],
  exposedHeaders: ['Content-Length', 'Content-Disposition'],
  maxAge: 600 // Cache preflight requests for 10 minutes
}));

// Body parser middleware with increased limits
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
app.use(express.raw({ limit: '50mb' }));

// Configure timeouts and limits for file uploads
app.use((req, res, next) => {
  // Increase timeout for file uploads to 10 minutes
  res.setTimeout(600000);
  
  // Increase server timeouts
  if (req.url.includes('/resume')) {
    req.setTimeout(600000);
    
    // Log upload request details
    console.log('Upload request received:', {
      url: req.url,
      method: req.method,
      contentType: req.get('content-type'),
      contentLength: req.get('content-length')
    });
  }
  
  next();
});

// Initialize uploads directory with enhanced error handling
const initUploads = () => {
  try {
    const uploadsDir = path.join(process.cwd(), 'uploads');
    const userUploadsDir = path.join(uploadsDir, 'users');
    
    // Create directories with full permissions if they don't exist
    [uploadsDir, userUploadsDir].forEach(dir => {
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true, mode: 0o777 });
        console.log('Created directory:', dir);
      }
      
      // Verify directory exists and is writable
      try {
        fs.accessSync(dir, fs.constants.W_OK);
        console.log('Directory is writable:', dir);
      } catch (error) {
        console.error(`Directory is not writable, attempting to fix permissions: ${dir}`);
        fs.chmodSync(dir, 0o777);
      }
      
      // Final verification
      fs.accessSync(dir, fs.constants.W_OK);
    });
    
    console.log('Upload directories initialized successfully');
    return uploadsDir;
  } catch (error) {
    console.error('Failed to initialize upload directories:', error);
    throw error;
  }
};

// Serve uploaded files
const uploadsPath = initUploads();
app.use('/uploads', express.static(uploadsPath));

// Start server function
const startServer = async () => {
  try {
    // Uploads directory already initialized

    // Test database connection
    await sequelize.authenticate();
    console.log('Database connected successfully');

    // Sync database (in development)
    if (process.env.NODE_ENV === 'development') {
      try {
        // First try without altering existing tables
        await sequelize.sync();
        console.log('Database synced without alterations');
      } catch (error) {
        console.warn('Initial sync failed, attempting force sync:', error.message);
        // If that fails, force sync (Warning: this will drop all tables)
        await sequelize.sync({ force: true });
        console.log('Database force synced');
      }
    }

    // Routes
    app.get('/', (req, res) => {
      res.json({ message: 'Welcome to KaamDhanda API' });
    });

    // API Routes
    app.use('/api/auth', authRoutes);
    app.use('/api/profile', profileRoutes);
    app.use('/api/profile', resumeRoutes);
    app.use('/api/jobs', jobRoutes);
    app.use('/api/companies', companyRoutes);
    app.use('/api/admin', adminRoutes);
    app.use('/api', reviewRoutes);

    const PORT = process.env.PORT || 5000;
    const HOST = process.env.HOST || '0.0.0.0';
    
    app.listen(PORT, HOST, () => {
      console.log(`Server is running on http://${HOST}:${PORT}`);
      console.log('Available on:');
      console.log(`  • http://localhost:${PORT}`);
      console.log(`  • http://127.0.0.1:${PORT}`);
    });
  } catch (error) {
    console.error('Server startup error:', error);
    process.exit(1);
  }
};

// Start the server
startServer();