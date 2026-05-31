const { DataTypes } = require('sequelize');
const sequelize = require('./index');
const User = require('./User');

const Message = sequelize.define('Message', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    comment: '接收用户ID'
  },
  from_user_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    comment: '发送用户ID'
  },
  type: {
    type: DataTypes.ENUM('reply', 'match', 'system', 'missed'),
    comment: '回复、撮合、系统、爽约'
  },
  title: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  content: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  related_id: {
    type: DataTypes.INTEGER,
    comment: '关联ID（帖子ID、撮合ID等）'
  },
  is_read: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  is_notified: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    comment: '是否已推送微信订阅消息'
  }
}, {
  tableName: 'messages',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

Message.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
Message.belongsTo(User, { foreignKey: 'from_user_id', as: 'from_user' });

module.exports = Message;
