import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import {
  createCompany,
  getCompanyById,
  updateCompany,
  getCompanies
} from '../controllers/companyController.js';
import {
  requestVerification,
  processVerification,
  getVerificationStatus
} from '../controllers/companyVerificationController.js';
import {
  getCompanyStats,
  searchCompanies
} from '../controllers/companyAnalyticsController.js';

const router = express.Router();

// Public routes
router.get('/', getCompanies);
router.get('/search', searchCompanies);
router.get('/:id', getCompanyById);
router.get('/:id/stats', getCompanyStats);

// Protected routes
router.post('/', protect, createCompany);
router.put('/:id', protect, updateCompany);

// Verification routes
router.post('/:id/verify', protect, requestVerification);
router.put('/:id/verify', protect, processVerification);
router.get('/:id/verification', protect, getVerificationStatus);

export default router;