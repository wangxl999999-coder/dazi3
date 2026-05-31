const crypto = require('crypto');
const axios = require('axios');
const { parseString } = require('xml2js');
const config = require('../config/config');
const Order = require('../models/Order');
const Post = require('../models/Post');
const Match = require('../models/Match');
const User = require('../models/User');
const Message = require('../models/Message');

function generateOrderNo() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const random = Math.floor(Math.random() * 100000).toString().padStart(5, '0');
  return `${year}${month}${day}${random}${Date.now().toString().slice(-5)}${random}`;
}

function generateNonceStr() {
  return Math.random().toString(36).substring(2, 15);
}

function sign(params, key) {
  const sortedParams = Object.keys(params).sort().reduce((result, key) => {
    if (params[key] && params[key] !== '') {
      result[key] = params[key];
    }
    return result;
  }, {});
  
  let signStr = Object.keys(sortedParams).map(key => `${key}=${sortedParams[key]}`).join('&');
  signStr += `&key=${key}`;
  
  return crypto.createHash('md5').update(signStr).digest('hex').toUpperCase();
}

exports.createUnifiedOrder = async (req, res) => {
  try {
    const userId = req.user.id;
    const { type, relatedId } = req.body;

    let amount = 0;
    let title = '';

    if (type === 'post') {
      amount = config.POST_FEE;
      const post = await Post.findByPk(relatedId);
      if (!post) {
        return res.status(404).json({ code: 404, message: '帖子不存在' });
      }
      if (post.user_id !== userId) {
        return res.status(403).json({ code: 403, message: '无权限操作' });
      }
      title = '发布帖子费用';
    } else if (type === 'match') {
      amount = config.MATCH_FEE;
      const match = await Match.findByPk(relatedId);
      if (!match) {
        return res.status(404).json({ code: 404, message: '撮合记录不存在' });
      }
      title = '撮合服务费用';
    } else {
      return res.status(400).json({ code: 400, message: '无效的支付类型' });
    }

    const orderNo = generateOrderNo();

    const order = await Order.create({
      order_no: orderNo,
      user_id: userId,
      type,
      related_id: relatedId,
      amount,
      pay_status: 'pending'
    });

    if (config.IS_DEV) {
      res.json({
        code: 200,
        data: {
          orderId: order.id,
          orderNo: order.order_no,
          devMode: true
        }
      });
      return;
    }

    const params = {
      appid: config.WECHAT.APPID,
      mch_id: config.WECHAT.MCH_ID,
      nonce_str: generateNonceStr(),
      body: title,
      out_trade_no: orderNo,
      total_fee: Math.round(amount * 100),
      spbill_create_ip: '127.0.0.1',
      notify_url: config.WECHAT.NOTIFY_URL,
      trade_type: 'JSAPI',
      openid: req.user.openid
    };

    params.sign = sign(params, config.WECHAT.MCH_KEY);

    let xml = '<xml>';
    for (const key in params) {
      xml += `<${key}>${params[key]}</${key}>`;
    }
    xml += '</xml>';

    try {
      const response = await axios.post('https://api.mch.weixin.qq.com/pay/unifiedorder', xml, {
        headers: { 'Content-Type': 'application/xml' }
      });

      parseString(response.data, async (err, result) => {
        if (err) {
          return res.status(500).json({ code: 500, message: '支付解析错误' });
        }

        const xmlResult = result.xml;
        
        if (xmlResult.return_code[0] === 'SUCCESS' && xmlResult.result_code[0] === 'SUCCESS') {
          const prepayId = xmlResult.prepay_id[0];
          
          order.prepay_id = prepayId;
          await order.save();

          const payParams = {
            appId: config.WECHAT.APPID,
            timeStamp: Math.floor(Date.now() / 1000).toString(),
            nonceStr: generateNonceStr(),
            package: `prepay_id=${prepayId}`,
            signType: 'MD5'
          };

          payParams.paySign = sign(payParams, config.WECHAT.MCH_KEY);

          res.json({
            code: 200,
            data: {
              orderId: order.id,
              orderNo: order.order_no,
              ...payParams
            }
          });
        } else {
          res.status(400).json({
            code: 400,
            message: xmlResult.return_msg[0] || '支付创建失败'
          });
        }
      });
    } catch (payError) {
      console.error('微信支付API错误:', payError);
      res.status(500).json({ code: 500, message: '支付服务暂时不可用' });
    }
  } catch (error) {
    console.error('创建支付订单错误:', error);
    res.status(500).json({ code: 500, message: '服务器错误' });
  }
};

async function processPaymentSuccess(order, transactionId) {
  order.pay_status = 'paid';
  order.pay_time = new Date();
  order.transaction_id = transactionId;
  await order.save();

  if (order.type === 'post') {
    const post = await Post.findByPk(order.related_id);
    if (post) {
      post.status = 'active';
      await post.save();
    }
  } else if (order.type === 'match') {
    const match = await Match.findByPk(order.related_id);
    if (match) {
      if (match.publisher_id === order.user_id) {
        match.publisher_paid = true;
        match.status = 'matched';
        await match.save();
        
        const post = await Post.findByPk(match.post_id);
        if (post) {
          post.status = 'matched';
          post.joined_count++;
          await post.save();
        }

        const publisher = await User.findByPk(match.publisher_id);
        const partner = await User.findByPk(match.partner_id);

        await Message.create({
          user_id: match.publisher_id,
          type: 'match',
          title: '撮合成功',
          content: `撮合成功！对方微信：${partner?.wechat || '未设置'}，电话：${partner?.phone || '未设置'}`,
          related_id: match.id
        });

        await Message.create({
          user_id: match.partner_id,
          type: 'match',
          title: '撮合成功',
          content: `撮合成功！对方微信：${publisher?.wechat || '未设置'}，电话：${publisher?.phone || '未设置'}`,
          related_id: match.id
        });
      }
    }
  }
}

exports.payNotify = async (req, res) => {
  let xml = '';
  req.on('data', chunk => {
    xml += chunk;
  });

  req.on('end', async () => {
    try {
      parseString(xml, async (err, result) => {
        if (err) {
          return res.send('<xml><return_code><![CDATA[FAIL]]></return_code></xml>');
        }

        const xmlResult = result.xml;
        
        if (xmlResult.return_code[0] === 'SUCCESS') {
          const outTradeNo = xmlResult.out_trade_no[0];
          const transactionId = xmlResult.transaction_id[0];

          const order = await Order.findOne({ where: { order_no: outTradeNo } });

          if (order && order.pay_status === 'pending') {
            await processPaymentSuccess(order, transactionId);
            res.send('<xml><return_code><![CDATA[SUCCESS]]></return_code></xml>');
          } else {
            res.send('<xml><return_code><![CDATA[FAIL]]></return_code></xml>');
          }
        } else {
          res.send('<xml><return_code><![CDATA[FAIL]]></return_code></xml>');
        }
      });
    } catch (error) {
      console.error('支付回调错误:', error);
      res.send('<xml><return_code><![CDATA[FAIL]]></return_code></xml>');
    }
  });
};

exports.simulatePaySuccess = async (req, res) => {
  try {
    const userId = req.user.id;
    const { orderId } = req.params;

    const order = await Order.findOne({ where: { id: orderId, user_id: userId, pay_status: 'pending' } });

    if (!order) {
      return res.status(404).json({ code: 404, message: '订单不存在或已支付' });
    }

    await processPaymentSuccess(order, `simulated_${Date.now()}`);

    res.json({
      code: 200,
      message: '模拟支付成功',
      data: { orderId: order.id, orderNo: order.order_no }
    });
  } catch (error) {
    console.error('模拟支付错误:', error);
    res.status(500).json({ code: 500, message: '服务器错误' });
  }
};

exports.getMatchDetail = async (req, res) => {
  try {
    const userId = req.user.id;
    const { matchId } = req.params;

    const match = await Match.findByPk(matchId, {
      include: [
        { model: User, as: 'publisher', attributes: ['id', 'nickname', 'avatar', 'wechat', 'phone'] },
        { model: User, as: 'partner', attributes: ['id', 'nickname', 'avatar', 'wechat', 'phone'] },
        { model: Post, as: 'post' }
      ]
    });

    if (!match) {
      return res.status(404).json({ code: 404, message: '撮合记录不存在' });
    }

    if (match.publisher_id !== userId && match.partner_id !== userId) {
      return res.status(403).json({ code: 403, message: '无权限查看' });
    }

    const matchData = match.toJSON();

    if (match.status !== 'matched' && match.status !== 'completed') {
      if (matchData.publisher) {
        matchData.publisher.wechat = undefined;
        matchData.publisher.phone = undefined;
      }
      if (matchData.partner) {
        matchData.partner.wechat = undefined;
        matchData.partner.phone = undefined;
      }
    }

    res.json({
      code: 200,
      data: matchData
    });
  } catch (error) {
    console.error('获取撮合详情错误:', error);
    res.status(500).json({ code: 500, message: '服务器错误' });
  }
};

exports.getMyMatches = async (req, res) => {
  try {
    const userId = req.user.id;
    const { page = 1, pageSize = 10 } = req.query;

    const { Op } = require('sequelize');

    const { count, rows } = await Match.findAndCountAll({
      where: {
        [Op.or]: [
          { publisher_id: userId },
          { partner_id: userId }
        ]
      },
      include: [
        { model: Post, as: 'post' },
        { model: User, as: 'publisher', attributes: ['id', 'nickname', 'avatar'] },
        { model: User, as: 'partner', attributes: ['id', 'nickname', 'avatar'] }
      ],
      order: [['created_at', 'DESC']],
      offset: (parseInt(page) - 1) * parseInt(pageSize),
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
    console.error('获取我的撮合错误:', error);
    res.status(500).json({ code: 500, message: '服务器错误' });
  }
};
