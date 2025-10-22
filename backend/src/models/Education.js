import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';
import User from './User.js';

const Education = sequelize.define('Education', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: false
  },
  institutionName: {
    type: DataTypes.STRING,
    allowNull: false
  },
  degree: {
    type: DataTypes.STRING,
    allowNull: false
  },
  fieldOfStudy: {
    type: DataTypes.STRING,
    allowNull: false
  },
  startDate: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  endDate: {
    type: DataTypes.DATEONLY,
    allowNull: true // For current students
  },
  isCurrentlyEnrolled: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  cgpa: {
    type: DataTypes.DECIMAL(3, 2), // Format: X.XX
    allowNull: true
  },
  percentage: {
    type: DataTypes.DECIMAL(5, 2), // Format: XXX.XX
    allowNull: true
  },
  achievements: {
    type: DataTypes.JSONB,
    defaultValue: []
  },
  relevantCoursework: {
    type: DataTypes.JSONB,
    defaultValue: []
  },
  projects: {
    type: DataTypes.JSONB,
    defaultValue: []
  },
  certificateUrl: {
    type: DataTypes.STRING,
    allowNull: true
  }
});

// Relationships
Education.belongsTo(User, { foreignKey: 'userId' });
User.hasMany(Education, { foreignKey: 'userId' });

export default Education;