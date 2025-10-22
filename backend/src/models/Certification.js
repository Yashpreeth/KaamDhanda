import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';
import User from './User.js';

const Certification = sequelize.define('Certification', {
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
  issuingOrganization: {
    type: DataTypes.STRING,
    allowNull: false
  },
  issueDate: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  expiryDate: {
    type: DataTypes.DATEONLY,
    allowNull: true
  },
  credentialId: {
    type: DataTypes.STRING,
    allowNull: true
  },
  credentialUrl: {
    type: DataTypes.STRING,
    allowNull: true
  },
  certificateFileUrl: {
    type: DataTypes.STRING,
    allowNull: true
  },
  skills: {
    type: DataTypes.JSONB,
    defaultValue: []
  },
  isDisplayed: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  }
});

// Relationships
Certification.belongsTo(User, { foreignKey: 'userId' });
User.hasMany(Certification, { foreignKey: 'userId' });

export default Certification;