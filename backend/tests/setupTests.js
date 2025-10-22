import { sequelize } from '../src/config/database.js';
import { User, Company, Review, Job } from '../src/models/index.js';

beforeAll(async () => {
  // Clear and sync database before tests
  try {
    await sequelize.sync({ force: true });
    console.log('Test database synchronized');
  } catch (error) {
    console.error('Database sync error:', error);
    throw error;
  }
});

beforeEach(async () => {
  // Clear all tables before each test
  try {
    await Promise.all([
      User.destroy({ where: {} }),
      Company.destroy({ where: {} }),
      Review.destroy({ where: {} }),
      Job.destroy({ where: {} })
    ]);
  } catch (error) {
    console.error('Table cleanup error:', error);
    throw error;
  }
});

afterAll(async () => {
  // Close database connection after all tests
  try {
    await sequelize.close();
    console.log('Database connection closed');
  } catch (error) {
    console.error('Error closing database:', error);
    throw error;
  }
});