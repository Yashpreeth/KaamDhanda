import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const AdminActivity = sequelize.define('AdminActivity', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  adminId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'Users',
      key: 'id'
    }
  },
  actionType: {
    type: DataTypes.ENUM(
      'COMPANY_VERIFY',
      'JOB_MODERATE',
      'REVIEW_MODERATE',
      'BULK_ACTION',
      'EXPORT_DATA',
      'OTHER'
    ),
    allowNull: false
  },
  entityType: {
    type: DataTypes.ENUM(
      'COMPANY',
      'JOB',
      'REVIEW',
      'USER'
    ),
    allowNull: false
  },
  entityId: {
    type: DataTypes.UUID,
    allowNull: true
  },
  details: {
    type: DataTypes.JSON,
    defaultValue: {}
  },
  ipAddress: {
    type: DataTypes.STRING,
    allowNull: true
  },
  userAgent: {
    type: DataTypes.STRING,
    allowNull: true
  }
});

export default AdminActivity;