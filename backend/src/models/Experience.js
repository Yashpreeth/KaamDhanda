import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';
import User from './User.js';

const Experience = sequelize.define('Experience', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: false
  },
  jobTitle: {
    type: DataTypes.STRING,
    allowNull: false
  },
  companyName: {
    type: DataTypes.STRING,
    allowNull: false
  },
  employmentType: {
    type: DataTypes.ENUM('Full-time', 'Part-time', 'Contract', 'Internship', 'Freelance'),
    allowNull: false
  },
  department: {
    type: DataTypes.STRING,
    allowNull: true
  },
  startDate: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  endDate: {
    type: DataTypes.DATEONLY,
    allowNull: true
  },
  isCurrentlyWorking: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  achievements: {
    type: DataTypes.JSONB,
    defaultValue: []
  },
  technologies: {
    type: DataTypes.JSONB,
    defaultValue: []
  },
  skills: {
    type: DataTypes.JSONB,
    defaultValue: []
  },
  location: {
    type: DataTypes.STRING,
    allowNull: true
  },
  salary: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  mediaUrls: {
    type: DataTypes.JSONB,
    defaultValue: []
  },
  visibility: {
    type: DataTypes.ENUM('public', 'employers', 'private'),
    defaultValue: 'public'
  }
});

// Relationships
Experience.belongsTo(User, { foreignKey: 'userId' });
User.hasMany(Experience, { foreignKey: 'userId' });

export default Experience;