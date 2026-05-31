const { DataTypes } = require('sequelize');
const sequelize = require('./index');

const User = sequelize.define('User', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  openid: {
    type: DataTypes.STRING(100),
    unique: true,
    allowNull: false
  },
  session_key: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  nickname: {
    type: DataTypes.STRING(50),
    allowNull: true
  },
  avatar: {
    type: DataTypes.STRING(500),
    allowNull: true
  },
  gender: {
    type: DataTypes.TINYINT,
    comment: '0未知 1男 2女'
  },
  phone: {
    type: DataTypes.STRING(20),
    allowNull: true
  },
  wechat: {
    type: DataTypes.STRING(50),
    allowNull: true
  },
  location: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  latitude: {
    type: DataTypes.DECIMAL(10, 7),
    allowNull: true
  },
  longitude: {
    type: DataTypes.DECIMAL(10, 7),
    allowNull: true
  },
  is_ban: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    comment: '是否被禁言'
  },
  ban_end_time: {
    type: DataTypes.DATE,
    allowNull: true,
    comment: '禁言结束时间'
  },
  balance: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0
  },
  subscribe_tmpl_ids: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: '订阅消息模板ID列表JSON'
  }
}, {
  tableName: 'users',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

module.exports = User;
