const { DataTypes } = require('sequelize');
const sequelize = require('./index');
const User = require('./User');
const Post = require('./Post');

const Reply = sequelize.define('Reply', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  post_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  content: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  is_accepted: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    comment: '是否被接受'
  },
  is_missed: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    comment: '是否爽约'
  }
}, {
  tableName: 'replies',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

Reply.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
Reply.belongsTo(Post, { foreignKey: 'post_id', as: 'post' });

module.exports = Reply;
