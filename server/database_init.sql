-- 同城搭子数据库初始化脚本

-- 创建数据库
CREATE DATABASE IF NOT EXISTS dazi_db 
CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;

USE dazi_db;

-- 用户表
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  openid VARCHAR(100) NOT NULL UNIQUE,
  session_key VARCHAR(100),
  nickname VARCHAR(50),
  avatar VARCHAR(500),
  gender TINYINT COMMENT '0未知 1男 2女',
  phone VARCHAR(20),
  wechat VARCHAR(50),
  location VARCHAR(100),
  latitude DECIMAL(10, 7),
  longitude DECIMAL(10, 7),
  is_ban BOOLEAN DEFAULT FALSE COMMENT '是否被禁言',
  ban_end_time DATETIME COMMENT '禁言结束时间',
  balance DECIMAL(10, 2) DEFAULT 0,
  subscribe_tmpl_ids TEXT COMMENT '订阅消息模板ID列表JSON',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_openid (openid),
  INDEX idx_is_ban (is_ban)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';

-- 帖子表
CREATE TABLE IF NOT EXISTS posts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  category VARCHAR(30) DEFAULT '综合' COMMENT '分类：综合、演出、沙龙、吃鸡、健身、台球等',
  title VARCHAR(100) NOT NULL,
  content TEXT NOT NULL,
  images TEXT COMMENT '图片URL列表，JSON格式',
  location VARCHAR(200),
  latitude DECIMAL(10, 7),
  longitude DECIMAL(10, 7),
  area VARCHAR(50) COMMENT '区域',
  city VARCHAR(50) COMMENT '城市',
  start_time DATETIME COMMENT '活动开始时间',
  people_count INT DEFAULT 1 COMMENT '需要人数',
  joined_count INT DEFAULT 0 COMMENT '已加入人数',
  status ENUM('draft', 'pending', 'active', 'matched', 'completed', 'cancelled') 
    DEFAULT 'draft' COMMENT '草稿、待支付、进行中、已撮合、已完成、已取消',
  view_count INT DEFAULT 0,
  like_count INT DEFAULT 0,
  is_draft BOOLEAN DEFAULT FALSE,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_user_id (user_id),
  INDEX idx_category (category),
  INDEX idx_area (area),
  INDEX idx_status (status),
  INDEX idx_created_at (created_at),
  INDEX idx_start_time (start_time),
  INDEX idx_location (latitude, longitude)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='帖子表';

-- 回复表
CREATE TABLE IF NOT EXISTS replies (
  id INT AUTO_INCREMENT PRIMARY KEY,
  post_id INT NOT NULL,
  user_id INT NOT NULL,
  content TEXT NOT NULL,
  is_accepted BOOLEAN DEFAULT FALSE COMMENT '是否被接受',
  is_missed BOOLEAN DEFAULT FALSE COMMENT '是否爽约',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_post_id (post_id),
  INDEX idx_user_id (user_id),
  INDEX idx_is_accepted (is_accepted)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='回复表';

-- 撮合表
CREATE TABLE IF NOT EXISTS matches (
  id INT AUTO_INCREMENT PRIMARY KEY,
  post_id INT NOT NULL,
  reply_id INT NOT NULL,
  publisher_id INT NOT NULL COMMENT '发布者ID',
  partner_id INT NOT NULL COMMENT '赴约者ID',
  meet_time DATETIME COMMENT '约定时间',
  meet_location VARCHAR(200) COMMENT '约定地点',
  note TEXT COMMENT '备注事项',
  status ENUM('pending', 'matched', 'completed', 'missed') 
    DEFAULT 'pending' COMMENT '待支付、已撮合、已完成、爽约',
  publisher_paid BOOLEAN DEFAULT FALSE,
  partner_paid BOOLEAN DEFAULT FALSE,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_post_id (post_id),
  INDEX idx_publisher_id (publisher_id),
  INDEX idx_partner_id (partner_id),
  INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='撮合表';

-- 收藏表
CREATE TABLE IF NOT EXISTS favorites (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  post_id INT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY unique_favorite (user_id, post_id),
  INDEX idx_user_id (user_id),
  INDEX idx_post_id (post_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='收藏表';

-- 消息表
CREATE TABLE IF NOT EXISTS messages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL COMMENT '接收用户ID',
  from_user_id INT COMMENT '发送用户ID',
  type ENUM('reply', 'match', 'system', 'missed') COMMENT '回复、撮合、系统、爽约',
  title VARCHAR(100) NOT NULL,
  content TEXT NOT NULL,
  related_id INT COMMENT '关联ID（帖子ID、撮合ID等）',
  is_read BOOLEAN DEFAULT FALSE,
  is_notified BOOLEAN DEFAULT FALSE COMMENT '是否已推送微信订阅消息',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_user_id (user_id),
  INDEX idx_is_read (is_read),
  INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='消息表';

-- 订单表
CREATE TABLE IF NOT EXISTS orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_no VARCHAR(32) NOT NULL UNIQUE,
  user_id INT NOT NULL,
  type ENUM('post', 'match') COMMENT '发布帖子、撮合费用',
  related_id INT COMMENT '关联ID',
  amount DECIMAL(10, 2) NOT NULL,
  pay_status ENUM('pending', 'paid', 'refunded', 'failed') DEFAULT 'pending',
  pay_time DATETIME,
  transaction_id VARCHAR(100) COMMENT '微信支付订单号',
  prepay_id VARCHAR(100),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_order_no (order_no),
  INDEX idx_user_id (user_id),
  INDEX idx_pay_status (pay_status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='订单表';

-- 插入一些测试数据
INSERT INTO users (openid, nickname, avatar, wechat, phone, location) VALUES
('test_openid_001', '小明同学', '', 'xiaoming123', '13800138001', '北京市朝阳区'),
('test_openid_002', '阳光女孩', '', 'sunny_girl', '13800138002', '北京市海淀区'),
('test_openid_003', '运动达人', '', 'sports_man', '13800138003', '北京市西城区');

INSERT INTO posts (user_id, category, title, content, location, area, city, people_count, status, view_count, like_count) VALUES
(1, '综合', '周末一起看电影《流浪地球3》', '好不容易盼到周末，想找个人一起去看《流浪地球3》，最好是下午场，看完可以一起吃个饭聊聊天。', '万达影城(CBD店)', '朝阳区', '北京市', 1, 'active', 156, 23),
(2, '健身', '求健身搭子，一起撸铁', '本人健身小白，想找个小伙伴一起健身互相监督，每周3-4次，地点在海淀区健身房，男女不限。', '海淀健身中心', '海淀区', '北京市', 2, 'active', 89, 15),
(3, '吃鸡', '今晚吃鸡，有没有一起的', '和平精英四缺一，来两个会玩的，语音开黑，冲战神！今晚8点准时上线。', '线上组队', '全市', '北京市', 2, 'active', 234, 45),
(1, '台球', '周末台球局，约起来', '周末下午2点，有没有打台球的，技术一般，就是娱乐，地点在朝阳区台球厅。', '星牌台球俱乐部', '朝阳区', '北京市', 2, 'active', 67, 12),
(2, '演出', '周杰伦演唱会，有没有一起的', '好不容易抢到周杰伦演唱会的门票，想找个同样喜欢周杰伦的朋友一起去，位置很好。', '鸟巢体育场', '朝阳区', '北京市', 1, 'active', 456, 78);
