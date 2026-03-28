const { DataTypes } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  const Testimonial = sequelize.define('Testimonial', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    clientName: {
      type: DataTypes.STRING(255),
      allowNull: false,
      field: 'client_name'
    },
    clientTitle: {
      type: DataTypes.STRING(255),
      allowNull: true,
      field: 'client_title'
    },
    clientCompany: {
      type: DataTypes.STRING(255),
      allowNull: true,
      field: 'client_company'
    },
    content: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    rating: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 5,
      validate: {
        min: 1,
        max: 5
      }
    },
    clientImageUrl: {
      type: DataTypes.STRING(500),
      allowNull: true,
      field: 'client_image_url'
    },
    companyLogoUrl: {
      type: DataTypes.STRING(500),
      allowNull: true,
      field: 'company_logo_url'
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
      field: 'is_active'
    },
    isFeatured: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
      field: 'is_featured'
    },
    displayOrder: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      field: 'display_order'
    },
    projectType: {
      type: DataTypes.STRING(100),
      allowNull: true,
      field: 'project_type'
    }
  }, {
    tableName: 'testimonials',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
  });

  return Testimonial;
};