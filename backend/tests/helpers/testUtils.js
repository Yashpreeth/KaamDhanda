const jwt = require('jsonwebtoken');

const generateTestToken = (user) => {
  return jwt.sign(
    { 
      id: user.id,
      role: user.role
    },
    process.env.JWT_SECRET || 'test-secret',
    { expiresIn: '24h' }
  );
};

const clearDatabase = async (models) => {
  for (const model of models) {
    await model.destroy({ where: {} });
  }
};

const createTestUser = async (User, data = {}) => {
  return User.create({
    name: data.name || 'Test User',
    email: data.email || 'test@example.com',
    password: data.password || 'password123',
    role: data.role || 'user'
  });
};

module.exports = {
  generateTestToken,
  clearDatabase,
  createTestUser
};