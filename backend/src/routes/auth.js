import express from 'express';
import { body } from 'express-validator';
import { register, login, getCurrentUser, updatePhone } from '../controllers/authController.js';
import { 
  sendEmailVerification,
  verifyEmail,
  sendPhoneVerification,
  verifyPhone,
  forgotPassword,
  resetPassword
} from '../controllers/verificationController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Validation middleware
const registerValidation = [
  body('email').isEmail().withMessage('Please enter a valid email'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters'),
  body('firstName').notEmpty().withMessage('First name is required'),
  body('lastName').notEmpty().withMessage('Last name is required'),
  body('role')
    .isIn(['student', 'employer', 'admin'])
    .withMessage('Role must be either student, employer, or admin')
];

const loginValidation = [
  body('email').isEmail().withMessage('Please enter a valid email'),
  body('password').notEmpty().withMessage('Password is required')
];

const phoneValidation = [
  body('phone')
    .matches(/^\+[1-9]\d{1,14}$/)
    .withMessage('Please enter a valid phone number with country code')
];

const otpValidation = [
  body('otp')
    .isLength({ min: 6, max: 6 })
    .isNumeric()
    .withMessage('Please enter a valid 6-digit OTP')
];

const passwordValidation = [
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters')
];

// Auth routes
router.post('/register', registerValidation, register);
router.post('/login', loginValidation, login);
router.get('/me', protect, getCurrentUser);

// Email verification routes
router.post('/send-email-verification', protect, sendEmailVerification);
router.post('/verify-email/:token', verifyEmail);

// Phone verification routes
router.patch('/update-phone', protect, phoneValidation, updatePhone);
router.post('/send-phone-verification', protect, sendPhoneVerification);
router.post('/verify-phone', protect, otpValidation, verifyPhone);

// Password reset routes
router.post('/forgot-password', 
  [body('email').isEmail().withMessage('Please enter a valid email')],
  forgotPassword
);
router.post('/reset-password/:token', passwordValidation, resetPassword);

export default router;