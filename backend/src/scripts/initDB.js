import sequelize from '../config/database.js';
import User from '../models/User.js';
import Token from '../models/Token.js';

const initDB = async () => {
  try {
    // Force sync (drops tables if they exist)
    await sequelize.sync({ force: true });
    console.log('Database synced successfully');

    // Create test admin user
    await User.create({
      email: 'admin@kaamdhanda.com',
      password: 'Admin@123',
      firstName: 'Admin',
      lastName: 'User',
      role: 'admin',
      isEmailVerified: true,
      isPhoneVerified: true
    });

    console.log('Test data created successfully');
    process.exit(0);
  } catch (error) {
    console.error('Database initialization error:', error);
    process.exit(1);
  }
};

initDB();