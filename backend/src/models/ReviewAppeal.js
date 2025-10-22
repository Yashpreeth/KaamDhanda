import { Model, DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';

class ReviewAppeal extends Model {}

ReviewAppeal.init({
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  reviewId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'reviews',
      key: 'id'
    }
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  status: {
    type: DataTypes.ENUM('pending', 'approved', 'rejected'),
    defaultValue: 'pending'
  },
  reason: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  additionalInfo: {
    type: DataTypes.TEXT
  },
  adminNotes: {
    type: DataTypes.TEXT
  },
  processedBy: {
    type: DataTypes.UUID,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  submittedAt: {
    type: DataTypes.DATE,
    allowNull: false
  },
  processedAt: {
    type: DataTypes.DATE
  },
  metaData: {
    type: DataTypes.JSONB,
    defaultValue: {}
  }
}, {
  sequelize,
  modelName: 'ReviewAppeal',
  tableName: 'review_appeals',
  timestamps: true
});

// Set up associations
ReviewAppeal.associate = (models) => {
  ReviewAppeal.belongsTo(models.Review, {
    foreignKey: 'reviewId',
    as: 'review'
  });
  
  ReviewAppeal.belongsTo(models.User, {
    foreignKey: 'userId',
    as: 'user'
  });
  
  ReviewAppeal.belongsTo(models.User, {
    foreignKey: 'processedBy',
    as: 'processor'
  });
};

export default ReviewAppeal;