import dotenv from 'dotenv';

// Load test environment variables
dotenv.config({ path: '.env.test' });

export default {
  test: {
    database: process.env.DB_NAME || 'kaamdhanda_test',
    username: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    host: process.env.DB_HOST || 'localhost',
    dialect: 'postgres',
    logging: false // Disable logging during tests
  }
};