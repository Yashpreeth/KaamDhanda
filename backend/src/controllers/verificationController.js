import crypto from 'crypto';
import { validationResult } from 'express-validator';
import User from '../models/User.js';
import Token from '../models/Token.js';
import { sendEmail, sendSMS, generateOTP, emailTemplates } from '../utils/communications.js';

// Generate token
const generateToken = () => crypto.randomBytes(32).toString('hex');

// @desc    Send email verification token
// @route   POST /api/auth/send-email-verification
// @access  Private
export const sendEmailVerification = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (user.isEmailVerified) {
      return res.status(400).json({ error: 'Email already verified' });
    }

    // Generate token
    const token = generateToken();
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

    // Save token
    await Token.create({
      userId: user.id,
      token,
      type: 'email',
      expiresAt
    });

    // Send verification email
    const { subject, html } = emailTemplates.verifyEmail(token);
    await sendEmail(user.email, subject, html);

    res.json({ message: 'Verification email sent' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

// @desc    Verify email
// @route   POST /api/auth/verify-email/:token
// @access  Public
export const verifyEmail = async (req, res) => {
  try {
    const { token } = req.params;

    // Find token
    const verificationToken = await Token.findOne({
      where: {
        token,
        type: 'email',
        expiresAt: {
          [Op.gt]: new Date()
        }
      }
    });

    if (!verificationToken) {
      return res.status(400).json({ error: 'Invalid or expired token' });
    }

    // Update user
    const user = await User.findByPk(verificationToken.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    user.isEmailVerified = true;
    await user.save();

    // Delete token
    await verificationToken.destroy();

    res.json({ message: 'Email verified successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

// @desc    Send phone verification OTP
// @route   POST /api/auth/send-phone-verification
// @access  Private
export const sendPhoneVerification = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (!user.phone) {
      return res.status(400).json({ error: 'Phone number not set' });
    }

    if (user.isPhoneVerified) {
      return res.status(400).json({ error: 'Phone already verified' });
    }

    // Generate OTP
    const otp = generateOTP();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Save OTP
    await Token.create({
      userId: user.id,
      token: otp,
      type: 'phone',
      expiresAt
    });

    // Send OTP via SMS
    await sendSMS(user.phone, `Your KaamDhanda verification code is: ${otp}`);

    // Also send via email as backup
    const { subject, html } = emailTemplates.phoneVerification(otp);
    await sendEmail(user.email, subject, html);

    res.json({ message: 'Verification code sent' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

// @desc    Verify phone OTP
// @route   POST /api/auth/verify-phone
// @access  Private
export const verifyPhone = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { otp } = req.body;

    // Find token
    const verificationToken = await Token.findOne({
      where: {
        token: otp,
        type: 'phone',
        userId: req.user.id,
        expiresAt: {
          [Op.gt]: new Date()
        }
      }
    });

    if (!verificationToken) {
      return res.status(400).json({ error: 'Invalid or expired code' });
    }

    // Update user
    const user = await User.findByPk(req.user.id);
    user.isPhoneVerified = true;
    await user.save();

    // Delete token
    await verificationToken.destroy();

    res.json({ message: 'Phone verified successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

// @desc    Request password reset
// @route   POST /api/auth/forgot-password
// @access  Public
export const forgotPassword = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email } = req.body;

    // Find user
    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Generate token
    const token = generateToken();
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    // Save token
    await Token.create({
      userId: user.id,
      token,
      type: 'password',
      expiresAt
    });

    // Send reset email
    const { subject, html } = emailTemplates.resetPassword(token);
    await sendEmail(user.email, subject, html);

    res.json({ message: 'Password reset email sent' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

// @desc    Reset password
// @route   POST /api/auth/reset-password/:token
// @access  Public
export const resetPassword = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { token } = req.params;
    const { password } = req.body;

    // Find token
    const resetToken = await Token.findOne({
      where: {
        token,
        type: 'password',
        expiresAt: {
          [Op.gt]: new Date()
        }
      }
    });

    if (!resetToken) {
      return res.status(400).json({ error: 'Invalid or expired token' });
    }

    // Update user password
    const user = await User.findByPk(resetToken.userId);
    user.password = password;
    await user.save();

    // Delete token
    await resetToken.destroy();

    // Delete all user sessions
    await Token.destroy({
      where: {
        userId: user.id,
        type: ['email', 'phone', 'password']
      }
    });

    res.json({ message: 'Password reset successful' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};