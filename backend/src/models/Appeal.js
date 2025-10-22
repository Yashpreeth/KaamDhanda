import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Appeal = sequelize.define('Appeal', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  reviewId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'Reviews',
      key: 'id'
    }
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'Users',
      key: 'id'
    }
  },
  reason: {
    type: DataTypes.STRING(1000),
    allowNull: false,
    validate: {
      len: [50, 1000]
    }
  },
  additionalInfo: {
    type: DataTypes.TEXT,
    validate: {
      len: [0, 2000]
    }
  },
  status: {
    type: DataTypes.ENUM('pending', 'approved', 'rejected'),
    defaultValue: 'pending'
  },
  adminId: {
    type: DataTypes.UUID,
    references: {
      model: 'Users',
      key: 'id'
    }
  },
  adminNotes: {
    type: DataTypes.STRING(500)
  },
  resolvedAt: {
    type: DataTypes.DATE
  }
}, {
  indexes: [
    {
      fields: ['reviewId'],
      unique: true
    },
    {
      fields: ['userId']
    },
    {
      fields: ['status']
    }
  ]
});

export default Appeal;