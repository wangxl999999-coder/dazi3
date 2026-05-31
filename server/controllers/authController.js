const axios = require('axios');
const jwt = require('jsonwebtoken');
const config = require('../config/config');
const User = require('../models/User');

exports.login = async (req, res) => {
  try {
    const { code } = req.body;
    
    if (!code) {
      return res.status(400).json({ code: 400, message: '缺少code参数' });
    }

    if (config.IS_DEV && code.startsWith('dev_')) {
      return handleDevLogin(code, res);
    }

    const url = `https://api.weixin.qq.com/sns/jscode2session?appid=${config.WECHAT.APPID}&secret=${config.WECHAT.SECRET}&js_code=${code}&grant_type=authorization_code`;
    
    let response;
    try {
      response = await axios.get(url);
    } catch (axiosErr) {
      if (config.IS_DEV) {
        return handleDevLogin(code, res);
      }
      return res.status(500).json({ code: 500, message: '微信接口请求失败' });
    }

    const { openid, session_key, errcode, errmsg } = response.data;

    if (errcode || !openid) {
      if (config.IS_DEV) {
        return handleDevLogin(code, res);
      }
      return res.status(400).json({ code: errcode || 400, message: errmsg || '微信登录失败' });
    }

    let user = await User.findOne({ where: { openid } });

    if (!user) {
      user = await User.create({
        openid,
        session_key,
        nickname: '微信用户',
        avatar: ''
      });
    } else {
      user.session_key = session_key;
      await user.save();
    }

    const token = jwt.sign({ userId: user.id }, config.JWT_SECRET, {
      expiresIn: '30d'
    });

    res.json({
      code: 200,
      data: {
        token,
        user: {
          id: user.id,
          nickname: user.nickname,
          avatar: user.avatar,
          phone: user.phone,
          wechat: user.wechat,
          is_ban: user.is_ban,
          ban_end_time: user.ban_end_time
        }
      }
    });
  } catch (error) {
    console.error('登录错误:', error);
    res.status(500).json({ code: 500, message: '服务器错误' });
  }
};

async function handleDevLogin(code, res) {
  const openid = `dev_${code.replace('dev_', '')}_${Date.now()}`;
  
  let user = await User.findOne({ where: { openid: `dev_${code.replace('dev_', '')}` } });

  if (!user) {
    user = await User.create({
      openid: `dev_${code.replace('dev_', '')}`,
      session_key: 'dev_session_key',
      nickname: `测试用户${Math.floor(Math.random() * 1000)}`,
      avatar: '',
      wechat: 'test_wechat',
      phone: '13800138000'
    });
  }

  const token = jwt.sign({ userId: user.id }, config.JWT_SECRET, {
    expiresIn: '30d'
  });

  res.json({
    code: 200,
    data: {
      token,
      user: {
        id: user.id,
        nickname: user.nickname,
        avatar: user.avatar,
        phone: user.phone,
        wechat: user.wechat,
        is_ban: user.is_ban,
        ban_end_time: user.ban_end_time
      }
    }
  });
}

exports.updateUserInfo = async (req, res) => {
  try {
    const { nickname, avatar, gender, phone, wechat, location, latitude, longitude } = req.body;
    
    const user = req.user;
    
    if (nickname !== undefined) user.nickname = nickname;
    if (avatar !== undefined) user.avatar = avatar;
    if (gender !== undefined) user.gender = gender;
    if (phone !== undefined) user.phone = phone;
    if (wechat !== undefined) user.wechat = wechat;
    if (location !== undefined) user.location = location;
    if (latitude !== undefined) user.latitude = latitude;
    if (longitude !== undefined) user.longitude = longitude;
    
    await user.save();
    
    res.json({
      code: 200,
      data: {
        id: user.id,
        nickname: user.nickname,
        avatar: user.avatar,
        phone: user.phone,
        wechat: user.wechat,
        location: user.location,
        is_ban: user.is_ban
      }
    });
  } catch (error) {
    console.error('更新用户信息错误:', error);
    res.status(500).json({ code: 500, message: '服务器错误' });
  }
};

exports.getUserInfo = async (req, res) => {
  try {
    const user = req.user;
    res.json({
      code: 200,
      data: {
        id: user.id,
        nickname: user.nickname,
        avatar: user.avatar,
        phone: user.phone,
        wechat: user.wechat,
        location: user.location,
        is_ban: user.is_ban,
        ban_end_time: user.ban_end_time,
        balance: user.balance
      }
    });
  } catch (error) {
    console.error('获取用户信息错误:', error);
    res.status(500).json({ code: 500, message: '服务器错误' });
  }
};
