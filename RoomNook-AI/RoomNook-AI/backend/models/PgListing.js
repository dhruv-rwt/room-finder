const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const PgListing = sequelize.define('PgListing', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  owner_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'pg_owners',
      key: 'id'
    }
  },
  title: {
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
  rent_amount: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  deposit_amount: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  room_type: {
    type: DataTypes.ENUM('single', 'double', 'triple', 'shared'),
    allowNull: false
  },
  available_from: {
    type: DataTypes.DATEONLY
  },
  images: {
    type: DataTypes.JSON
  },
  amenities: {
    type: DataTypes.JSON
  },
  contact_phone: {
    type: DataTypes.STRING(15)
  },
  contact_email: {
    type: DataTypes.STRING(100)
  },
  latitude: {
    type: DataTypes.DECIMAL(10,8)
  },
  longitude: {
    type: DataTypes.DECIMAL(11,8)
  },
  verification_status: {
    type: DataTypes.ENUM('pending', 'verified', 'rejected'),
    defaultValue: 'pending'
  }
}, {
  tableName: 'pg_listings',
  timestamps: false
});

module.exports = PgListing;
