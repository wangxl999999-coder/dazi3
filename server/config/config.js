module.exports = {
  PORT: 3000,
  JWT_SECRET: 'your_jwt_secret_key_here_change_in_production',
  WECHAT: {
    APPID: 'your_wechat_appid',
    SECRET: 'your_wechat_secret',
    MCH_ID: 'your_merchant_id',
    MCH_KEY: 'your_merchant_key',
    NOTIFY_URL: 'http://your-domain.com/api/pay/notify'
  },
  DATABASE: {
    host: 'localhost',
    user: 'root',
    password: 'your_password',
    database: 'dazi_db',
    port: 3306
  },
  POST_FEE: 5,
  MATCH_FEE: 5
};
