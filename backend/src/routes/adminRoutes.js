import express from 'express';
import { adminController } from '../controllers/adminController.js';
console.log('adminController:', adminController);
console.log('getDashboardStats:', adminController.getDashboardStats);
import { protect } from '../middleware/auth.js';
import { isAdmin } from '../middleware/isAdmin.js';
import { validateRequest } from '../middleware/validation.js';
import { adminValidation } from '../validations/adminValidation.js';
import { validateReviewRoute, validateStatusValue } from '../middleware/routeValidation.js';

const router = express.Router();

// Apply authentication and admin check to all routes
router.use(protect, isAdmin);

// Dashboard
router.get('/dashboard', adminController.getDashboardStats);

// Company Management
router.get('/companies', (req, res) => adminController.getCompanies(req, res));
router.patch(
  '/companies/:companyId/verify',
  validateRequest(adminValidation.updateCompanyStatus),
  (req, res) => adminController.updateCompanyStatus(req, res)
);

// Job Management
router.get('/jobs', (req, res) => adminController.getJobs(req, res));
router.patch(
  '/jobs/:jobId/status',
  validateRequest(adminValidation.updateJobStatus),
  (req, res) => adminController.updateJobStatus(req, res)
);

// Review Management
router.get('/reviews', (req, res) => adminController.getReviews(req, res));

// Debug middleware to log route information
const debugRoute = (req, res, next) => {
  console.log('Route debug info:', {
    originalUrl: req.originalUrl,
    path: req.path,
    params: req.params,
    route: req.route?.path,
    baseUrl: req.baseUrl,
    timestamp: new Date().toISOString()
  });
  next();
};

// Main review status update route
router.patch(
  '/reviews/:reviewId/status',
  debugRoute,
  validateRequest(adminValidation.updateReviewStatus),
  validateReviewRoute,
  validateStatusValue,
  (req, res) => adminController.updateReviewStatus(req, res)
);

// Catch malformed review status URLs
router.all('/reviews/:reviewId/status*', (req, res) => {
  res.status(400).json({
    status: 'error',
    message: 'Invalid URL format. The correct format is /api/admin/reviews/{reviewId}/status'
  });
});

export default router;