const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const JobOpening = sequelize.define('JobOpening', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  title: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  slug: {
    type: DataTypes.STRING(255),
    allowNull: false,
    unique: true
  },
  department: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  location: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  type: {
    type: DataTypes.ENUM('full-time', 'part-time', 'contract', 'internship'),
    defaultValue: 'full-time'
  },
  description: {
    type: DataTypes.TEXT('long'),
    allowNull: false
  },
  requirements: {
    type: DataTypes.TEXT('long'),
    allowNull: false
  },
  responsibilities: {
    type: DataTypes.TEXT('long'),
    allowNull: true
  },
  salary_range: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  benefits: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  posted_by: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  status: {
    type: DataTypes.ENUM('open', 'closed', 'on-hold'),
    defaultValue: 'open'
  },
  application_email: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  deadline: {
    type: DataTypes.DATE,
    allowNull: true
  },
  view_count: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  }
}, {
  tableName: 'job_openings',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

module.exports = JobOpening;