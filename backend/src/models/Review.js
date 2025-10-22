import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Review = sequelize.define('Review', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  companyId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'Companies',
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
  title: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      len: [5, 100]
    }
  },
  review: {
    type: DataTypes.TEXT,
    allowNull: false,
    validate: {
      len: [20, 2000]
    }
  },
  // Ratings out of 5
  workLifeBalance: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: 1,
      max: 5
    }
  },
  compensation: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: 1,
      max: 5
    }
  },
  careerGrowth: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: 1,
      max: 5
    }
  },
  culture: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: 1,
      max: 5
    }
  },
  overallRating: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: 1,
      max: 5
    }
  },
  pros: {
    type: DataTypes.TEXT,
    allowNull: false,
    validate: {
      len: [10, 1000]
    }
  },
  cons: {
    type: DataTypes.TEXT,
    allowNull: false,
    validate: {
      len: [10, 1000]
    }
  },
  employmentStatus: {
    type: DataTypes.ENUM('current', 'former'),
    allowNull: false
  },
  jobTitle: {
    type: DataTypes.STRING,
    allowNull: false
  },
  location: {
    type: DataTypes.STRING,
    allowNull: false
  },
  employmentDuration: {
    type: DataTypes.STRING,
    allowNull: false
  },
  isVerified: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  status: {
    type: DataTypes.ENUM('pending', 'approved', 'rejected'),
    defaultValue: 'pending'
  },
  helpfulCount: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  metaData: {
    type: DataTypes.JSON,
    defaultValue: {}
  }
}, {
  indexes: [
    {
      fields: ['companyId']
    },
    {
      fields: ['userId']
    },
    {
      fields: ['status']
    },
    {
      fields: ['overallRating']
    }
  ]
});

// Instance method to format review for public display
Review.prototype.toPublicJSON = function() {
  const {
    id, title, review, workLifeBalance, compensation, careerGrowth,
    culture, overallRating, pros, cons, employmentStatus, jobTitle,
    location, employmentDuration, isVerified, helpfulCount, createdAt
  } = this;

  return {
    id,
    title,
    review,
    ratings: {
      workLifeBalance,
      compensation,
      careerGrowth,
      culture,
      overall: overallRating
    },
    pros,
    cons,
    employment: {
      status: employmentStatus,
      jobTitle,
      location,
      duration: employmentDuration
    },
    isVerified,
    helpfulCount,
    createdAt
  };
};

export default Review;