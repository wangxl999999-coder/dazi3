const path = require('path');
module.exports = {
  PORT: 3000,
  JWT_SECRET: 'your_jwt_secret_key_here_change_in_production',
  IS_DEV: true,
  WECHAT: {
    APPID: 'your_wechat_appid',
    SECRET: 'your_wechat_secret',
    MCH_ID: 'your_merchant_id',
    MCH_KEY: 'your_merchant_key',
    NOTIFY_URL: 'http://your-domain.com/api/pay/notify'
  },
  DATABASE: {
    dialect: 'sqlite',
    storage: path.join(__dirname, '..', 'database.sqlite'),
    logging: false
  },
  POST_FEE: 5,
  MATCH_FEE: 5
};
