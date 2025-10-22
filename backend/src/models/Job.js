import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';
import User from './User.js';

const Job = sequelize.define('Job', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: true,
      len: [3, 100]
    }
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: false,
    validate: {
      notEmpty: true,
      len: [10, 5000]
    }
  },
  companyName: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: true,
      len: [2, 100]
    }
  },
  location: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: true
    }
  },
  type: {
    type: DataTypes.ENUM('full-time', 'part-time', 'contract', 'internship', 'remote'),
    allowNull: false
  },
  experienceLevel: {
    type: DataTypes.ENUM('entry', 'intermediate', 'senior', 'lead', 'manager'),
    allowNull: false
  },
  skills: {
    type: DataTypes.JSONB,
    defaultValue: [],
    validate: {
      isValidSkillsArray(value) {
        if (!Array.isArray(value)) {
          throw new Error('Skills must be an array');
        }
        if (value.some(skill => typeof skill !== 'string')) {
          throw new Error('Skills must be strings');
        }
      }
    }
  },
  requirements: {
    type: DataTypes.JSONB,
    defaultValue: [],
    validate: {
      isValidRequirementsArray(value) {
        if (!Array.isArray(value)) {
          throw new Error('Requirements must be an array');
        }
      }
    }
  },
  responsibilities: {
    type: DataTypes.JSONB,
    defaultValue: [],
    validate: {
      isValidResponsibilitiesArray(value) {
        if (!Array.isArray(value)) {
          throw new Error('Responsibilities must be an array');
        }
      }
    }
  },
  salaryRange: {
    type: DataTypes.JSONB,
    validate: {
      isValidSalaryRange(value) {
        if (!value.min || !value.max || value.min > value.max) {
          throw new Error('Invalid salary range');
        }
      }
    }
  },
  benefits: {
    type: DataTypes.JSONB,
    defaultValue: []
  },
  applicationDeadline: {
    type: DataTypes.DATE,
    validate: {
      isAfterToday(value) {
        if (value && value < new Date()) {
          throw new Error('Deadline must be in the future');
        }
      }
    }
  },
  status: {
    type: DataTypes.ENUM('draft', 'published', 'closed', 'archived'),
    defaultValue: 'draft'
  },
  isRemote: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  employerId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'Users',
      key: 'id'
    }
  },
  companyId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'Companies',
      key: 'id'
    }
  },
  applicationCount: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  viewCount: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  metaData: {
    type: DataTypes.JSONB,
    defaultValue: {}
  }
}, {
  timestamps: true,
  indexes: [
    {
      fields: ['title'],
      type: 'FULLTEXT'
    },
    {
      fields: ['description'],
      type: 'FULLTEXT'
    },
    {
      fields: ['companyName'],
      type: 'FULLTEXT'
    },
    {
      fields: ['location']
    },
    {
      fields: ['type']
    },
    {
      fields: ['experienceLevel']
    },
    {
      fields: ['status']
    },
    {
      fields: ['employerId']
    }
  ],
  hooks: {
    beforeValidate: (job) => {
      // Ensure arrays are properly formatted
      if (job.skills && typeof job.skills === 'string') {
        job.skills = JSON.parse(job.skills);
      }
      if (job.requirements && typeof job.requirements === 'string') {
        job.requirements = JSON.parse(job.requirements);
      }
      if (job.responsibilities && typeof job.responsibilities === 'string') {
        job.responsibilities = JSON.parse(job.responsibilities);
      }
      if (job.benefits && typeof job.benefits === 'string') {
        job.benefits = JSON.parse(job.benefits);
      }
      // Ensure salaryRange is properly formatted
      if (job.salaryRange && typeof job.salaryRange === 'string') {
        job.salaryRange = JSON.parse(job.salaryRange);
      }
    }
  }
});

// Note: Associations are now handled in models/index.js

export default Job;