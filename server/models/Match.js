const { DataTypes } = require('sequelize');
const sequelize = require('./index');
const User = require('./User');
const Post = require('./Post');
const Reply = require('./Reply');

const Match = sequelize.define('Match', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  post_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  reply_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  publisher_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  partner_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  meet_time: {
    type: DataTypes.DATE
  },
  meet_location: {
    type: DataTypes.STRING(200)
  },
  note: {
    type: DataTypes.TEXT
  },
  status: {
    type: DataTypes.STRING(20),
    defaultValue: 'pending'
  },
  publisher_paid: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  partner_paid: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  }
}, {
  tableName: 'matches',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

Match.belongsTo(Post, { foreignKey: 'post_id', as: 'post' });
Match.belongsTo(Reply, { foreignKey: 'reply_id', as: 'reply' });
Match.belongsTo(User, { foreignKey: 'publisher_id', as: 'publisher' });
Match.belongsTo(User, { foreignKey: 'partner_id', as: 'partner' });

module.exports = Match;
