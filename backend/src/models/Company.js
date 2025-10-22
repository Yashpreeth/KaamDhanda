import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Company = sequelize.define('Company', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  website: {
    type: DataTypes.STRING,
    allowNull: true,
    validate: {
      isUrl: true
    }
  },
  logo: {
    type: DataTypes.STRING, // URL to logo image
    allowNull: true
  },
  size: {
    type: DataTypes.ENUM('1-10', '11-50', '51-200', '201-500', '501-1000', '1000+'),
    allowNull: false
  },
  industry: {
    type: DataTypes.STRING,
    allowNull: false
  },
  foundedYear: {
    type: DataTypes.INTEGER,
    allowNull: true,
    validate: {
      min: 1800,
      max: new Date().getFullYear()
    }
  },
  headquarters: {
    type: DataTypes.STRING,
    allowNull: false
  },
  socialMedia: {
    type: DataTypes.JSON,
    defaultValue: {},
    // Store social media links: LinkedIn, Twitter, etc.
  },
  metaData: {
    type: DataTypes.JSON,
    defaultValue: {}
    // For future extensibility: company culture, benefits, etc.
  },
  verificationStatus: {
    type: DataTypes.ENUM('pending', 'verified', 'rejected'),
    defaultValue: 'pending'
  },
  rating: {
    type: DataTypes.FLOAT,
    defaultValue: 0
  },
  reviewCount: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  employerId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'Users',
      key: 'id'
    }
  }
}, {
  indexes: [
    {
      unique: true,
      fields: ['name']
    },
    {
      fields: ['industry']
    },
    {
      fields: ['employerId']
    }
  ]
});

// Instance methods
Company.prototype.toPublicJSON = function() {
  const { id, name, description, website, logo, size, industry, 
          foundedYear, headquarters, socialMedia, verificationStatus } = this;
  return {
    id,
    name,
    description,
    website,
    logo,
    size,
    industry,
    foundedYear,
    headquarters,
    socialMedia,
    verificationStatus
  };
};

export default Company;