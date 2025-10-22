import { body } from 'express-validator';

export const reviewValidation = {
  createReview: [
    // companyId is now taken from URL params
    
    body('title')
      .trim()
      .isLength({ min: 5, max: 100 })
      .withMessage('Title must be between 5 and 100 characters'),
    
    body('review')
      .trim()
      .isLength({ min: 20, max: 2000 })
      .withMessage('Review must be between 20 and 2000 characters'),
    
    body(['workLifeBalance', 'compensation', 'careerGrowth', 'culture'])
      .isInt({ min: 1, max: 5 })
      .withMessage('Ratings must be between 1 and 5'),
    
    body(['pros', 'cons'])
      .trim()
      .isLength({ min: 10, max: 1000 })
      .withMessage('Pros and cons must be between 10 and 1000 characters'),
    
    body('employmentStatus')
      .isIn(['current', 'former'])
      .withMessage('Employment status must be either current or former'),
    
    body('jobTitle')
      .trim()
      .notEmpty()
      .withMessage('Job title is required'),
    
    body('location')
      .trim()
      .notEmpty()
      .withMessage('Location is required'),
    
    body('employmentDuration')
      .trim()
      .notEmpty()
      .withMessage('Employment duration is required')
  ]
};