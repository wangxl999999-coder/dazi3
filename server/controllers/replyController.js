const Reply = require('../models/Reply');
const Post = require('../models/Post');
const User = require('../models/User');
const Message = require('../models/Message');
const Match = require('../models/Match');

exports.createReply = async (req, res) => {
  try {
    const userId = req.user.id;
    const { postId, content } = req.body;

    if (!content) {
      return res.status(400).json({ code: 400, message: '回复内容不能为空' });
    }

    const post = await Post.findByPk(postId);
    if (!post) {
      return res.status(404).json({ code: 404, message: '帖子不存在' });
    }

    if (post.status !== 'active') {
      return res.status(400).json({ code: 400, message: '该帖子已结束或已撮合' });
    }

    const reply = await Reply.create({
      post_id: postId,
      user_id: userId,
      content
    });

    await Message.create({
      user_id: post.user_id,
      from_user_id: userId,
      type: 'reply',
      title: '收到新回复',
      content: `有人回复了你的帖子：${post.title}`,
      related_id: postId
    });

    const replyWithUser = await Reply.findByPk(reply.id, {
      include: [{ model: User, as: 'user', attributes: ['id', 'nickname', 'avatar'] }]
    });

    res.json({
      code: 200,
      data: replyWithUser
    });
  } catch (error) {
    console.error('创建回复错误:', error);
    res.status(500).json({ code: 500, message: '服务器错误' });
  }
};

exports.acceptReply = async (req, res) => {
  try {
    const userId = req.user.id;
    const { replyId } = req.params;

    const reply = await Reply.findByPk(replyId, {
      include: [{ model: Post, as: 'post' }]
    });

    if (!reply) {
      return res.status(404).json({ code: 404, message: '回复不存在' });
    }

    if (reply.post.user_id !== userId) {
      return res.status(403).json({ code: 403, message: '无权限操作' });
    }

    if (reply.is_accepted) {
      return res.status(400).json({ code: 400, message: '该回复已被接受' });
    }

    if (reply.post.status === 'matched') {
      return res.status(400).json({ code: 400, message: '该帖子已撮合成功' });
    }

    const existingMatch = await Match.findOne({
      where: { post_id: reply.post_id, status: 'pending' }
    });

    if (existingMatch) {
      return res.status(400).json({ code: 400, message: '已有待支付的撮合订单' });
    }

    const match = await Match.create({
      post_id: reply.post_id,
      reply_id: replyId,
      publisher_id: userId,
      partner_id: reply.user_id,
      meet_time: reply.post.start_time,
      meet_location: reply.post.location,
      status: 'pending'
    });

    reply.is_accepted = true;
    await reply.save();

    await Message.create({
      user_id: reply.user_id,
      from_user_id: userId,
      type: 'match',
      title: '赴约请求已接受',
      content: `对方已接受你的赴约请求，请等待对方完成支付`,
      related_id: match.id
    });

    res.json({
      code: 200,
      data: match
    });
  } catch (error) {
    console.error('接受回复错误:', error);
    res.status(500).json({ code: 500, message: '服务器错误' });
  }
};

exports.markMissed = async (req, res) => {
  try {
    const userId = req.user.id;
    const { matchId } = req.params;

    const match = await Match.findByPk(matchId);

    if (!match) {
      return res.status(404).json({ code: 404, message: '撮合记录不存在' });
    }

    if (match.publisher_id !== userId) {
      return res.status(403).json({ code: 403, message: '无权限操作' });
    }

    if (match.status !== 'matched') {
      return res.status(400).json({ code: 400, message: '该撮合尚未完成支付' });
    }

    match.status = 'missed';
    await match.save();

    const reply = await Reply.findByPk(match.reply_id);
    if (reply) {
      reply.is_missed = true;
      await reply.save();
    }

    const partner = await User.findByPk(match.partner_id);
    if (partner) {
      partner.is_ban = true;
      const banEndTime = new Date();
      banEndTime.setDate(banEndTime.getDate() + 7);
      partner.ban_end_time = banEndTime;
      await partner.save();
    }

    await Message.create({
      user_id: match.partner_id,
      from_user_id: userId,
      type: 'missed',
      title: '被标记爽约',
      content: `你被标记为爽约，账号将被限制发言7天`,
      related_id: matchId
    });

    res.json({
      code: 200,
      message: '标记成功'
    });
  } catch (error) {
    console.error('标记爽约错误:', error);
    res.status(500).json({ code: 500, message: '服务器错误' });
  }
};

exports.deleteReply = async (req, res) => {
  try {
    const userId = req.user.id;
    const { replyId } = req.params;

    const reply = await Reply.findByPk(replyId);

    if (!reply) {
      return res.status(404).json({ code: 404, message: '回复不存在' });
    }

    if (reply.user_id !== userId) {
      return res.status(403).json({ code: 403, message: '无权限操作' });
    }

    if (reply.is_accepted) {
      return res.status(400).json({ code: 400, message: '已被接受的回复不能删除' });
    }

    await reply.destroy();

    res.json({
      code: 200,
      message: '删除成功'
    });
  } catch (error) {
    console.error('删除回复错误:', error);
    res.status(500).json({ code: 500, message: '服务器错误' });
  }
};
