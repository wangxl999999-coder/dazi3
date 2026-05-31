const { DataTypes } = require('sequelize');
const sequelize = require('./index');
const User = require('./User');

const Post = sequelize.define('Post', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  category: {
    type: DataTypes.STRING(30),
    defaultValue: '综合',
    comment: '分类：综合、演出、沙龙、吃鸡、健身、台球等'
  },
  title: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  content: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  images: {
    type: DataTypes.TEXT,
    comment: '图片URL列表，JSON格式'
  },
  location: {
    type: DataTypes.STRING(200),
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
  area: {
    type: DataTypes.STRING(50),
    comment: '区域'
  },
  city: {
    type: DataTypes.STRING(50),
    comment: '城市'
  },
  start_time: {
    type: DataTypes.DATE,
    allowNull: true,
    comment: '活动开始时间'
  },
  people_count: {
    type: DataTypes.INTEGER,
    defaultValue: 1,
    comment: '需要人数'
  },
  joined_count: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    comment: '已加入人数'
  },
  status: {
    type: DataTypes.ENUM('draft', 'pending', 'active', 'matched', 'completed', 'cancelled'),
    defaultValue: 'draft',
    comment: '草稿、待支付、进行中、已撮合、已完成、已取消'
  },
  view_count: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  like_count: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  is_draft: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  }
}, {
  tableName: 'posts',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

Post.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

module.exports = Post;
