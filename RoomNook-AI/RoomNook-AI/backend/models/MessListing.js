const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const MessListing = sequelize.define('MessListing', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: DataTypes.STRING(200),
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT
  },
  address: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  city: {
    type: DataTypes.STRING(50),
    allowNull: false
  },
  state: {
    type: DataTypes.STRING(50),
    allowNull: false
  },
  pincode: {
    type: DataTypes.STRING(10),
    allowNull: false
  },
  contact_phone: {
    type: DataTypes.STRING(15)
  },
  contact_email: {
    type: DataTypes.STRING(100)
  },
  meal_plans: {
    type: DataTypes.JSON
  },
  pricing: {
    type: DataTypes.JSON
  },
  food_types: {
    type: DataTypes.ENUM('veg', 'non-veg', 'both'),
    defaultValue: 'both'
  },
  service_hours: {
    type: DataTypes.JSON
  },
  delivery_available: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  rating: {
    type: DataTypes.DECIMAL(3, 2),
    defaultValue: 0.00
  },
  total_reviews: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  images: {
    type: DataTypes.JSON
  },
  status: {
    type: DataTypes.ENUM('active', 'inactive'),
    defaultValue: 'active'
  }
}, {
  tableName: 'mess_listings',
  timestamps: false
});

module.exports = MessListing;
