import express from 'express';
import { reviewAppealController } from '../controllers/reviewAppealController.js';
import { protect } from '../middleware/auth.js';
import { isAdmin } from '../middleware/isAdmin.js';
import { validateRequest } from '../middleware/validation.js';
import { appealValidation } from '../validations/appealValidation.js';

const router = express.Router();

// User routes (protected)
router.post(
  '/reviews/:reviewId/appeal',
  protect,
  validateRequest(appealValidation.submitAppeal),
  reviewAppealController.submitAppeal
);

// Admin routes (protected + admin only)
router.get(
  '/appeals',
  protect,
  isAdmin,
  reviewAppealController.getAppeals
);

router.patch(
  '/appeals/:appealId',
  protect,
  isAdmin,
  validateRequest(appealValidation.processAppeal),
  reviewAppealController.processAppeal
);

export default router;