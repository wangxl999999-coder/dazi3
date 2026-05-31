const axios = require('axios');
const config = require('../config/config');
const Message = require('../models/Message');
const User = require('../models/User');

exports.getMessageList = async (req, res) => {
  try {
    const userId = req.user.id;
    const { page = 1, pageSize = 20, type } = req.query;

    const where = { user_id: userId };
    if (type) {
      where.type = type;
    }

    const { count, rows } = await Message.findAndCountAll({
      where,
      include: [
        { model: User, as: 'from_user', attributes: ['id', 'nickname', 'avatar'] }
      ],
      order: [['created_at', 'DESC']],
      offset: (page - 1) * pageSize,
      limit: parseInt(pageSize)
    });

    res.json({
      code: 200,
      data: {
        list: rows,
        total: count,
        page: parseInt(page),
        pageSize: parseInt(pageSize)
      }
    });
  } catch (error) {
    console.error('获取消息列表错误:', error);
    res.status(500).json({ code: 500, message: '服务器错误' });
  }
};

exports.markAsRead = async (req, res) => {
  try {
    const userId = req.user.id;
    const { messageId } = req.params;

    const message = await Message.findOne({ where: { id: messageId, user_id: userId } });

    if (!message) {
      return res.status(404).json({ code: 404, message: '消息不存在' });
    }

    message.is_read = true;
    await message.save();

    res.json({
      code: 200,
      message: '标记成功'
    });
  } catch (error) {
    console.error('标记已读错误:', error);
    res.status(500).json({ code: 500, message: '服务器错误' });
  }
};

exports.markAllAsRead = async (req, res) => {
  try {
    const userId = req.user.id;

    await Message.update(
      { is_read: true },
      { where: { user_id: userId, is_read: false } }
    );

    res.json({
      code: 200,
      message: '全部标记已读'
    });
  } catch (error) {
    console.error('全部标记已读错误:', error);
    res.status(500).json({ code: 500, message: '服务器错误' });
  }
};

exports.getUnreadCount = async (req, res) => {
  try {
    const userId = req.user.id;

    const count = await Message.count({
      where: { user_id: userId, is_read: false }
    });

    res.json({
      code: 200,
      data: { count }
    });
  } catch (error) {
    console.error('获取未读消息数错误:', error);
    res.status(500).json({ code: 500, message: '服务器错误' });
  }
};

exports.saveSubscribeTemplate = async (req, res) => {
  try {
    const userId = req.user.id;
    const { tmplIds } = req.body;

    const user = await User.findByPk(userId);
    user.subscribe_tmpl_ids = JSON.stringify(tmplIds);
    await user.save();

    res.json({
      code: 200,
      message: '保存成功'
    });
  } catch (error) {
    console.error('保存订阅模板错误:', error);
    res.status(500).json({ code: 500, message: '服务器错误' });
  }
};

exports.sendSubscribeMessage = async (userId, templateId, data, page) => {
  try {
    const user = await User.findByPk(userId);
    if (!user || !user.subscribe_tmpl_ids) return;

    const tmplIds = JSON.parse(user.subscribe_tmpl_ids || '[]');
    if (!tmplIds.includes(templateId)) return;

    const tokenUrl = `https://api.weixin.qq.com/cgi-bin/token?grant_type=client_credential&appid=${config.WECHAT.APPID}&secret=${config.WECHAT.SECRET}`;
    const tokenRes = await axios.get(tokenUrl);
    const accessToken = tokenRes.data.access_token;

    if (!accessToken) return;

    const url = `https://api.weixin.qq.com/cgi-bin/message/subscribe/send?access_token=${accessToken}`;
    
    const body = {
      touser: user.openid,
      template_id: templateId,
      page,
      data
    };

    await axios.post(url, body);
  } catch (error) {
    console.error('发送订阅消息错误:', error);
  }
};
