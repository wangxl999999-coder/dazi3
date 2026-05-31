const { DataTypes } = require('sequelize');
const sequelize = require('./index');
const User = require('./User');

const Order = sequelize.define('Order', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  order_no: {
    type: DataTypes.STRING(32),
    unique: true,
    allowNull: false
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  type: {
    type: DataTypes.STRING(20)
  },
  related_id: {
    type: DataTypes.INTEGER
  },
  amount: {
    type: DataTypes.FLOAT,
    allowNull: false
  },
  pay_status: {
    type: DataTypes.STRING(20),
    defaultValue: 'pending'
  },
  pay_time: {
    type: DataTypes.DATE
  },
  transaction_id: {
    type: DataTypes.STRING(100)
  },
  prepay_id: {
    type: DataTypes.STRING(100)
  }
}, {
  tableName: 'orders',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

Order.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

module.exports = Order;
