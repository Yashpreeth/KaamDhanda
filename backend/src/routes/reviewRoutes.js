import express from 'express';
import reviewController from '../controllers/reviewController.js';
import { protect as authenticate } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validation.js';
import { reviewValidation } from '../validations/reviewValidation.js';

const router = express.Router();

// Create a new review
router.post(
  '/companies/:companyId/reviews',
  authenticate,
  validateRequest(reviewValidation.createReview),
  reviewController.createReview
);

// Get company reviews
router.get(
  '/companies/:companyId/reviews',
  reviewController.getCompanyReviews
);

// Get company review statistics
router.get(
  '/companies/:companyId/reviews/stats',
  reviewController.getCompanyReviewStats
);

// Mark a review as helpful
router.post(
  '/reviews/:reviewId/helpful',
  authenticate,
  reviewController.markReviewHelpful
);

export default router;