import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';
import User from './User.js';
import Job from './Job.js';

const JobApplication = sequelize.define('JobApplication', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  userId: {
    type: DataTypes.UUID,
    references: {
      model: User,
      key: 'id'
    },
    allowNull: false
  },
  jobId: {
    type: DataTypes.UUID,
    references: {
      model: Job,
      key: 'id'
    },
    allowNull: false
  },
  status: {
    type: DataTypes.ENUM('pending', 'reviewed', 'shortlisted', 'interviewed', 'offered', 'accepted', 'rejected'),
    defaultValue: 'pending'
  },
  coverLetter: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  resume: {
    type: DataTypes.STRING, // URL/path to resume file
    allowNull: true
  },
  employerNotes: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  appliedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  lastStatusUpdateAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  timestamps: true
});

export default JobApplication;