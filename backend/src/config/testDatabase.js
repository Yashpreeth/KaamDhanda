import { Sequelize } from 'sequelize';

const testSequelize = new Sequelize('sqlite::memory:', {
  logging: false, // Disable logging for tests
  dialect: 'sqlite'
});

export default testSequelize;