const jwt = require('jsonwebtoken');
const config = require('../config/config');
const User = require('../models/User');

module.exports = async (req, res, next) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  
  if (!token) {
    return res.status(401).json({ code: 401, message: '未登录' });
  }

  try {
    const decoded = jwt.verify(token, config.JWT_SECRET);
    const user = await User.findByPk(decoded.userId);
    
    if (!user) {
      return res.status(401).json({ code: 401, message: '用户不存在' });
    }

    req.user = user;

    if (user.is_ban && user.ban_end_time && new Date() < new Date(user.ban_end_time)) {
      if (req.path.includes('/replies') && req.method === 'POST') {
        return res.status(403).json({ code: 403, message: '您已被限制发言，无法回复' });
      }
    }

    next();
  } catch (error) {
    return res.status(401).json({ code: 401, message: '登录已过期' });
  }
};
