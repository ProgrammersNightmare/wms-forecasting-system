const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const CompanyInfo = sequelize.define('CompanyInfo', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  // Company Basic Info
  company_name: {
    type: DataTypes.STRING(255),
    allowNull: false,
    defaultValue: 'Your Company Name'
  },
  tagline: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  logo: {
    type: DataTypes.STRING(500),
    allowNull: true
  },
  
  // About Us Content
  about_history: {
    type: DataTypes.TEXT('long'),
    allowNull: true
  },
  about_mission: {
    type: DataTypes.TEXT('long'),
    allowNull: true
  },
  about_vision: {
    type: DataTypes.TEXT('long'),
    allowNull: true
  },
  about_values: {
    type: DataTypes.TEXT('long'),
    allowNull: true
  },
  about_team: {
    type: DataTypes.TEXT('long'), // JSON string of team members
    allowNull: true
  },
  
  // Contact Info
  contact_address: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  contact_city: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  contact_country: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  contact_phone: {
    type: DataTypes.STRING(50),
    allowNull: true
  },
  contact_email: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  contact_map_url: {
    type: DataTypes.STRING(500),
    allowNull: true
  },
  
  // Social Media
  social_facebook: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  social_twitter: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  social_linkedin: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  social_instagram: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  
  // SEO
  meta_title: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  meta_description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  
  last_updated_by: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'users',
      key: 'id'
    }
  }
}, {
  tableName: 'company_info',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

module.exports = CompanyInfo;