import express from 'express';
import cors from 'cors';
import authRoutes from './routes/auth.js';
import companyRoutes from './routes/companyRoutes.js';
import jobRoutes from './routes/jobRoutes.js';
import reviewRoutes from './routes/reviewRoutes.js';
import appealRoutes from './routes/appealRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import userDashboardRoutes from './routes/userDashboardRoutes.js';
import { errorHandler } from './middleware/errorHandler.js';

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/companies', companyRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/appeals', appealRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/user', userDashboardRoutes);

// Error handling
app.use(errorHandler);

export default app;