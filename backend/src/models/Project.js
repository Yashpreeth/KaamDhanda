import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';
import User from './User.js';

const Project = sequelize.define('Project', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: false
  },
  title: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  projectType: {
    type: DataTypes.ENUM('Academic', 'Personal', 'Open Source', 'Freelance', 'School Project'),
    allowNull: false
  },
  technologies: {
    type: DataTypes.JSONB,
    defaultValue: []
  },
  startDate: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  endDate: {
    type: DataTypes.DATEONLY,
    allowNull: true
  },
  status: {
    type: DataTypes.ENUM('Completed', 'In Progress', 'On Hold'),
    allowNull: false
  },
  role: {
    type: DataTypes.STRING,
    allowNull: true
  },
  projectUrl: {
    type: DataTypes.STRING,
    allowNull: true
  },
  githubUrl: {
    type: DataTypes.STRING,
    allowNull: true
  },
  teamSize: {
    type: DataTypes.INTEGER,
    defaultValue: 1
  },
  mediaUrls: {
    type: DataTypes.JSONB,
    defaultValue: []
  },
  impactMetrics: {
    type: DataTypes.JSONB,
    defaultValue: {}
  },
  visibility: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  isHighlight: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  }
});

// Relationships
Project.belongsTo(User, { foreignKey: 'userId' });
User.hasMany(Project, { foreignKey: 'userId' });

export default Project;