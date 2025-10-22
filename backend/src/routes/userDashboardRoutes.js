import express from 'express';
import { userDashboardController } from '../controllers/userDashboardController.js';
import { authenticate } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validation.js';
import { userDashboardValidation } from '../validations/userDashboardValidation.js';

const router = express.Router();

// Apply authentication to all routes
router.use(authenticate);

// Dashboard overview
router.get('/dashboard', userDashboardController.getDashboardOverview);

// Job applications
router.get('/applications', userDashboardController.getJobApplications);
router.get(
  '/applications/:applicationId',
  userDashboardController.getApplicationStatus
);
router.patch(
  '/applications/:applicationId',
  validateRequest(userDashboardValidation.updateApplication),
  userDashboardController.updateApplication
);

// Saved jobs
router.get('/saved-jobs', userDashboardController.getSavedJobs);
router.post(
  '/jobs/:jobId/save',
  validateRequest(userDashboardValidation.saveJob),
  userDashboardController.saveJob
);
router.delete('/jobs/:jobId/save', userDashboardController.removeSavedJob);

export default router;