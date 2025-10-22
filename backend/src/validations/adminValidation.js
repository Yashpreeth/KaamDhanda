import { body } from 'express-validator';

export const adminValidation = {
  updateCompanyStatus: [
    body('isVerified')
      .isBoolean()
      .withMessage('isVerified must be a boolean'),
    
    body('verificationNotes')
      .optional()
      .trim()
      .isLength({ min: 10, max: 500 })
      .withMessage('Verification notes must be between 10 and 500 characters')
  ],

  updateJobStatus: [
    body('status')
      .isIn(['pending', 'approved', 'rejected'])
      .withMessage('Invalid status value'),
    
    body('adminNotes')
      .optional()
      .trim()
      .isLength({ min: 10, max: 500 })
      .withMessage('Admin notes must be between 10 and 500 characters')
  ],

  updateReviewStatus: [
    body('status')
      .isIn(['pending', 'approved', 'rejected'])
      .withMessage('Invalid status value'),
    
    body('adminNotes')
      .optional()
      .trim()
      .isLength({ min: 10, max: 500 })
      .withMessage('Admin notes must be between 10 and 500 characters')
  ],

  bulkUpdateCompanies: [
    body('companyIds')
      .isArray()
      .withMessage('companyIds must be an array'),
    body('companyIds.*')
      .isUUID()
      .withMessage('Each companyId must be a valid UUID'),
    body('action')
      .isIn(['verify', 'unverify'])
      .withMessage('Invalid action'),
    body('notes')
      .optional()
      .trim()
      .isLength({ min: 10, max: 500 })
      .withMessage('Notes must be between 10 and 500 characters')
  ],

  bulkUpdateJobs: [
    body('jobIds')
      .isArray()
      .withMessage('jobIds must be an array'),
    body('jobIds.*')
      .isUUID()
      .withMessage('Each jobId must be a valid UUID'),
    body('action')
      .isIn(['approve', 'reject'])
      .withMessage('Invalid action'),
    body('notes')
      .optional()
      .trim()
      .isLength({ min: 10, max: 500 })
      .withMessage('Notes must be between 10 and 500 characters')
  ],

  bulkUpdateReviews: [
    body('reviewIds')
      .isArray()
      .withMessage('reviewIds must be an array'),
    body('reviewIds.*')
      .isUUID()
      .withMessage('Each reviewId must be a valid UUID'),
    body('action')
      .isIn(['approve', 'reject'])
      .withMessage('Invalid action'),
    body('notes')
      .optional()
      .trim()
      .isLength({ min: 10, max: 500 })
      .withMessage('Notes must be between 10 and 500 characters')
  ],

  exportData: [
    body('type')
      .isIn(['companies', 'jobs', 'reviews'])
      .withMessage('Invalid export type'),
    body('format')
      .optional()
      .isIn(['csv', 'json'])
      .withMessage('Invalid export format'),
    body('filters')
      .optional()
      .isObject()
      .withMessage('Filters must be an object')
  ]
};