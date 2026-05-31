const { Sequelize } = require('sequelize');
const config = require('../config/config');

const sequelize = new Sequelize(
  config.DATABASE.database,
  config.DATABASE.user,
  config.DATABASE.password,
  {
    host: config.DATABASE.host,
    port: config.DATABASE.port,
    dialect: 'mysql',
    timezone: '+08:00',
    logging: false
  }
);

module.exports = sequelize;
