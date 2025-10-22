import dotenv from 'dotenv';
import User from '../models/User.js';
import { generateToken } from '../utils/auth.js';
import bcrypt from 'bcryptjs';

// Load environment variables
dotenv.config();

const createAdminUser = async () => {
  try {
    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('admin123', salt);

    // Create admin user
    const adminUser = await User.create({
      firstName: 'Admin',
      lastName: 'User',
      email: 'admin@kaamdhanda.com',
      password: hashedPassword,
      role: 'admin',
      isEmailVerified: true,
      profileCompletionPercentage: 100,
      phone: '+1234567890',
      lastActive: new Date()
    });

    // Generate token
    const token = generateToken(adminUser);

    console.log('Admin user created successfully');
    console.log('Token:', token);
    
    process.exit(0);
  } catch (error) {
    console.error('Error creating admin user:', error);
    process.exit(1);
  }
};

createAdminUser();