import jwt from 'jsonwebtoken';
import { validationResult } from 'express-validator';
import User from '../models/User.js';

// Generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE
  });
};

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
export const register = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, password, firstName, lastName, role } = req.body;

    // Check if user exists
    const userExists = await User.findOne({ where: { email } });
    if (userExists) {
      return res.status(400).json({ 
        error: 'User already exists' 
      });
    }

    // Create user
    const user = await User.create({
      email,
      password,
      firstName,
      lastName,
      role
    });

    // Calculate initial profile completion
    user.calculateProfileCompletion();
    await user.save();

    // Generate token
    const token = generateToken(user.id);

    res.status(201).json({
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      profileCompletionPercentage: user.profileCompletionPercentage,
      token
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ 
      error: 'Server error' 
    });
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
export const login = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, password } = req.body;

    // Find user
    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(401).json({ 
        error: 'Invalid credentials' 
      });
    }

    // Check password
    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ 
        error: 'Invalid credentials' 
      });
    }

    // Update last active
    user.lastActive = new Date();
    await user.save();

    // Generate token
    const token = generateToken(user.id);

    res.json({
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      profileCompletionPercentage: user.profileCompletionPercentage,
      token
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ 
      error: 'Server error' 
    });
  }
};

// @desc    Get current user
// @route   GET /api/auth/me
// @access  Private
export const getCurrentUser = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ['password'] }
    });

    if (!user) {
      return res.status(404).json({ 
        error: 'User not found' 
      });
    }

    res.json(user);
  } catch (error) {
    console.error(error);
    res.status(500).json({ 
      error: 'Server error' 
    });
  }
};

// @desc    Update user phone number
// @route   PATCH /api/auth/update-phone
// @access  Private
export const updatePhone = async (req, res) => {
  try {
    const { phone } = req.body;
    const user = await User.findByPk(req.user.id);

    if (!user) {
      return res.status(404).json({ 
        error: 'User not found' 
      });
    }

    // Reset phone verification if number changes
    if (user.phone !== phone) {
      user.isPhoneVerified = false;
    }

    user.phone = phone;
    await user.save();

    res.json({
      message: 'Phone number updated successfully',
      user: {
        id: user.id,
        phone: user.phone,
        isPhoneVerified: user.isPhoneVerified
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ 
      error: 'Server error' 
    });
  }
};