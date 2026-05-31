const { Op } = require('sequelize');
const Post = require('../models/Post');
const User = require('../models/User');
const Favorite = require('../models/Favorite');
const Reply = require('../models/Reply');
const Order = require('../models/Order');
const config = require('../config/config');

exports.getPostList = async (req, res) => {
  try {
    const { 
      category, 
      area, 
      keyword, 
      sortBy = 'time',
      page = 1, 
      pageSize = 10,
      latitude,
      longitude
    } = req.query;

    const where = {
      status: { [Op.in]: ['active', 'matched'] }
    };

    if (category && category !== '全部') {
      where.category = category;
    }

    if (area && area !== '全部') {
      where.area = area;
    }

    if (keyword) {
      where.title = { [Op.like]: `%${keyword}%` };
    }

    let order = [['created_at', 'DESC']];
    if (sortBy === 'people') {
      order = [['people_count', 'DESC']];
    } else if (sortBy === 'time') {
      order = [['start_time', 'ASC']];
    }

    const { count, rows } = await Post.findAndCountAll({
      where,
      include: [
        { model: User, as: 'user', attributes: ['id', 'nickname', 'avatar'] }
      ],
      order,
      offset: (page - 1) * pageSize,
      limit: parseInt(pageSize)
    });

    let posts = rows.map(post => ({
      ...post.toJSON(),
      images: post.images ? JSON.parse(post.images) : [],
      distance: latitude && longitude && post.latitude && post.longitude
        ? calculateDistance(latitude, longitude, post.latitude, post.longitude)
        : null
    }));

    if (sortBy === 'distance' && latitude && longitude) {
      posts = posts.filter(p => p.distance !== null).sort((a, b) => a.distance - b.distance);
    }

    res.json({
      code: 200,
      data: {
        list: posts,
        total: count,
        page: parseInt(page),
        pageSize: parseInt(pageSize)
      }
    });
  } catch (error) {
    console.error('获取帖子列表错误:', error);
    res.status(500).json({ code: 500, message: '服务器错误' });
  }
};

exports.getPostDetail = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;

    const post = await Post.findByPk(id, {
      include: [
        { model: User, as: 'user', attributes: ['id', 'nickname', 'avatar', 'wechat', 'phone'] }
      ]
    });

    if (!post) {
      return res.status(404).json({ code: 404, message: '帖子不存在' });
    }

    post.view_count++;
    await post.save();

    const isFavorite = userId ? await Favorite.findOne({ where: { user_id: userId, post_id: id } }) : false;

    const replies = await Reply.findAll({
      where: { post_id: id },
      include: [{ model: User, as: 'user', attributes: ['id', 'nickname', 'avatar'] }],
      order: [['created_at', 'DESC']]
    });

    res.json({
      code: 200,
      data: {
        ...post.toJSON(),
        images: post.images ? JSON.parse(post.images) : [],
        is_favorite: !!isFavorite,
        replies: replies
      }
    });
  } catch (error) {
    console.error('获取帖子详情错误:', error);
    res.status(500).json({ code: 500, message: '服务器错误' });
  }
};

exports.createPost = async (req, res) => {
  try {
    const userId = req.user.id;
    const {
      category,
      title,
      content,
      images,
      location,
      latitude,
      longitude,
      area,
      city,
      start_time,
      people_count,
      is_draft
    } = req.body;

    if (!is_draft && (!title || !content)) {
      return res.status(400).json({ code: 400, message: '标题和内容不能为空' });
    }

    const post = await Post.create({
      user_id: userId,
      category: category || '综合',
      title: title || '',
      content: content || '',
      images: images ? JSON.stringify(images) : null,
      location,
      latitude,
      longitude,
      area,
      city,
      start_time: start_time ? new Date(start_time) : null,
      people_count: people_count || 1,
      status: is_draft ? 'draft' : 'pending',
      is_draft: !!is_draft
    });

    res.json({
      code: 200,
      data: post
    });
  } catch (error) {
    console.error('创建帖子错误:', error);
    res.status(500).json({ code: 500, message: '服务器错误' });
  }
};

exports.updatePost = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const updateData = req.body;

    const post = await Post.findOne({ where: { id, user_id: userId } });

    if (!post) {
      return res.status(404).json({ code: 404, message: '帖子不存在' });
    }

    if (updateData.images) {
      updateData.images = JSON.stringify(updateData.images);
    }
    if (updateData.start_time) {
      updateData.start_time = new Date(updateData.start_time);
    }
    if (updateData.is_draft !== undefined && !updateData.is_draft) {
      updateData.status = 'pending';
    }

    await post.update(updateData);

    res.json({
      code: 200,
      data: post
    });
  } catch (error) {
    console.error('更新帖子错误:', error);
    res.status(500).json({ code: 500, message: '服务器错误' });
  }
};

exports.deletePost = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    const post = await Post.findOne({ where: { id, user_id: userId } });

    if (!post) {
      return res.status(404).json({ code: 404, message: '帖子不存在' });
    }

    await post.destroy();

    res.json({
      code: 200,
      message: '删除成功'
    });
  } catch (error) {
    console.error('删除帖子错误:', error);
    res.status(500).json({ code: 500, message: '服务器错误' });
  }
};

exports.getMyPosts = async (req, res) => {
  try {
    const userId = req.user.id;
    const { status, page = 1, pageSize = 10 } = req.query;

    const where = { user_id: userId };
    if (status) {
      where.status = status;
    }

    const { count, rows } = await Post.findAndCountAll({
      where,
      order: [['created_at', 'DESC']],
      offset: (page - 1) * pageSize,
      limit: parseInt(pageSize)
    });

    const posts = rows.map(post => ({
      ...post.toJSON(),
      images: post.images ? JSON.parse(post.images) : []
    }));

    res.json({
      code: 200,
      data: {
        list: posts,
        total: count,
        page: parseInt(page),
        pageSize: parseInt(pageSize)
      }
    });
  } catch (error) {
    console.error('获取我的帖子错误:', error);
    res.status(500).json({ code: 500, message: '服务器错误' });
  }
};

exports.toggleFavorite = async (req, res) => {
  try {
    const userId = req.user.id;
    const { postId } = req.params;

    const post = await Post.findByPk(postId);
    if (!post) {
      return res.status(404).json({ code: 404, message: '帖子不存在' });
    }

    const favorite = await Favorite.findOne({ where: { user_id: userId, post_id: postId } });

    if (favorite) {
      await favorite.destroy();
      post.like_count = Math.max(0, post.like_count - 1);
      await post.save();
      res.json({ code: 200, data: { is_favorite: false } });
    } else {
      await Favorite.create({ user_id: userId, post_id: postId });
      post.like_count++;
      await post.save();
      res.json({ code: 200, data: { is_favorite: true } });
    }
  } catch (error) {
    console.error('收藏操作错误:', error);
    res.status(500).json({ code: 500, message: '服务器错误' });
  }
};

exports.getMyFavorites = async (req, res) => {
  try {
    const userId = req.user.id;
    const { page = 1, pageSize = 10 } = req.query;

    const { count, rows } = await Favorite.findAndCountAll({
      where: { user_id: userId },
      include: [
        {
          model: Post,
          as: 'post',
          include: [{ model: User, as: 'user', attributes: ['id', 'nickname', 'avatar'] }]
        }
      ],
      order: [['created_at', 'DESC']],
      offset: (page - 1) * pageSize,
      limit: parseInt(pageSize)
    });

    const favorites = rows.map(item => ({
      ...item.post.toJSON(),
      images: item.post.images ? JSON.parse(item.post.images) : []
    }));

    res.json({
      code: 200,
      data: {
        list: favorites,
        total: count,
        page: parseInt(page),
        pageSize: parseInt(pageSize)
      }
    });
  } catch (error) {
    console.error('获取收藏列表错误:', error);
    res.status(500).json({ code: 500, message: '服务器错误' });
  }
};

function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 1000) / 1000;
}
