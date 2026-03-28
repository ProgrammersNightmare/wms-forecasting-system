// /backend/src/models/HistoricalSales.js
const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const HistoricalSales = sequelize.define('HistoricalSales', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    date: {
      type: DataTypes.DATEONLY,
      allowNull: false
    },
    store_id: DataTypes.STRING(20),
    product_id: {
      type: DataTypes.STRING(20),
      allowNull: false
    },
    category: DataTypes.STRING(50),
    region: DataTypes.STRING(50),
    inventory_level: DataTypes.INTEGER,
    units_sold: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    units_ordered: DataTypes.INTEGER,
    demand_forecast: DataTypes.DECIMAL(10, 2),
    price: DataTypes.DECIMAL(10, 2),
    discount: DataTypes.DECIMAL(5, 2),
    weather_condition: DataTypes.STRING(50),
    holiday_promotion: DataTypes.STRING(20),
    is_holiday: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    is_promotion: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    competitor_price: DataTypes.DECIMAL(10, 2),
    seasonality: DataTypes.STRING(20),
    // Explicitly define the timestamp columns that exist
    createdAt: {
      type: DataTypes.DATE,
      field: 'created_at'
    },
    updatedAt: {
      type: DataTypes.DATE,
      field: 'updated_at'
    }
  }, {
    tableName: 'historical_sales',
    timestamps: true,  // Enable timestamps but use our field mapping
    underscored: true, // This tells Sequelize to use snake_case in DB
    indexes: [
      { fields: ['product_id', 'date'] },
      { fields: ['category'] },
      { fields: ['date'] }
    ]
  });

  return HistoricalSales;
};