import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';
import User from './User.js';

const Skill = sequelize.define('Skill', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: false
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  category: {
    type: DataTypes.STRING,
    allowNull: false
  },
  proficiency: {
    type: DataTypes.ENUM('Beginner', 'Intermediate', 'Advanced', 'Expert'),
    allowNull: false
  },
  yearsOfExperience: {
    type: DataTypes.DECIMAL(4, 1), // Format: XX.X
    allowNull: true
  },
  endorsements: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  isTopSkill: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  priority: {
    type: DataTypes.INTEGER, // For ordering top skills
    allowNull: true
  },
  lastUsed: {
    type: DataTypes.DATEONLY,
    allowNull: true
  },
  certifications: {
    type: DataTypes.JSONB,
    defaultValue: []
  }
});

// Relationships
Skill.belongsTo(User, { foreignKey: 'userId' });
User.hasMany(Skill, { foreignKey: 'userId' });

export default Skill;