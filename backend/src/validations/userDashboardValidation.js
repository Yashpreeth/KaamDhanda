import { body } from 'express-validator';

export const userDashboardValidation = {
  saveJob: [
    body('notes')
      .optional()
      .isString()
      .trim()
      .isLength({ max: 1000 })
      .withMessage('Notes must not exceed 1000 characters')
  ],

  updateApplication: [
    body('action')
      .isIn(['withdraw'])
      .withMessage('Invalid action. Allowed actions: withdraw')
  ]
};

export default userDashboardValidation;