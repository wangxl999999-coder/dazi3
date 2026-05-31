const { Sequelize } = require('sequelize');
const config = require('../config/config');

const sequelize = new Sequelize({
  dialect: config.DATABASE.dialect,
  storage: config.DATABASE.storage,
  logging: config.DATABASE.logging,
  define: {
    freezeTableName: true
  }
});

module.exports = sequelize;
