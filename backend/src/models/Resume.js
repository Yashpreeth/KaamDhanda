import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';
import User from './User.js';

const Resume = sequelize.define('Resume', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: false
  },
  fileName: {
    type: DataTypes.STRING,
    allowNull: false
  },
  fileUrl: {
    type: DataTypes.STRING,
    allowNull: false
  },
  fileSize: {
    type: DataTypes.INTEGER, // in bytes
    allowNull: false
  },
  version: {
    type: DataTypes.STRING,
    defaultValue: 'v1'
  },
  isPrimary: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  parsedData: {
    type: DataTypes.JSONB,
    allowNull: true
  }
});

// Relationships
Resume.belongsTo(User, { foreignKey: 'userId' });
User.hasMany(Resume, { foreignKey: 'userId' });

export default Resume;