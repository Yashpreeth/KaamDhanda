import { body } from 'express-validator';

export const appealValidation = {
  submitAppeal: [
    body('reason')
      .trim()
      .isLength({ min: 50, max: 1000 })
      .withMessage('Appeal reason must be between 50 and 1000 characters'),
    
    body('additionalInfo')
      .optional()
      .trim()
      .isLength({ max: 2000 })
      .withMessage('Additional information must not exceed 2000 characters')
  ],

  processAppeal: [
    body('status')
      .isIn(['approved', 'rejected'])
      .withMessage('Status must be either approved or rejected'),
    
    body('adminNotes')
      .trim()
      .isLength({ min: 10, max: 500 })
      .withMessage('Admin notes must be between 10 and 500 characters')
  ]
};