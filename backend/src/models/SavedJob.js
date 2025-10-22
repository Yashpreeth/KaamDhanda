import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';
import User from './User.js';
import Job from './Job.js';

const SavedJob = sequelize.define('SavedJob', {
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
  notes: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  savedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  timestamps: true,
  indexes: [
    {
      unique: true,
      fields: ['userId', 'jobId']
    }
  ]
});

export default SavedJob;