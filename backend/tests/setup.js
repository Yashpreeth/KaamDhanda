const dotenv = require('dotenv');
const { Sequelize } = require('sequelize');
const path = require('path');

// Load environment variables
dotenv.config({ path: path.join(__dirname, '..', '.env') });

// Set test environment variables
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret';

// Create test database connection
const testSequelize = new Sequelize('sqlite::memory:', {
  logging: false,
  dialect: 'sqlite'
});

// Set up database before tests
beforeAll(async () => {
  try {
    // Sync all models with the database
    await testSequelize.sync({ force: true });
  } catch (error) {
    console.error('Test database setup failed:', error);
    process.exit(1);
  }
});

// Clean up after tests
afterAll(async () => {
  await testSequelize.close();
});

module.exports = {
  testSequelize
};