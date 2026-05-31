# 同城搭子 - 微信小程序

一个基于微信小程序和Node.js的同城结伴搭子平台，用户可以发布活动、寻找伙伴、撮合约会。

## 功能特性

### 用户功能
- ✅ 微信一键登录
- ✅ 个人资料管理（头像、昵称、微信、电话）
- ✅ 微信订阅消息通知

### 帖子功能
- ✅ 发布帖子（付费5元）
- ✅ 帖子分类：综合、演出、沙龙、吃鸡、健身、台球等
- ✅ 帖子筛选：区域筛选、时间筛选
- ✅ 帖子排序：距离排序、人数排序、时间排序
- ✅ 帖子搜索：按标题搜索
- ✅ 帖子图片上传（最多9张）
- ✅ 帖子预览功能
- ✅ 帖子草稿功能
- ✅ 帖子收藏功能
- ✅ 帖子浏览、回复功能

### 撮合功能
- ✅ 用户回复留言
- ✅ 发布者接受赴约
- ✅ 支付撮合费用（5元）
- ✅ 撮合成功后查看对方联系方式（微信、电话）
- ✅ 约定时间、地点、事项通知
- ✅ 帖子标识为撮合成功
- ✅ 活动结束标记
- ✅ 爽约标记（自动限制账号7天留言回复权限）

### 分享推广
- ✅ 分享给好友
- ✅ 分享到朋友圈
- ✅ 生成推广海报

## 技术栈

### 后端
- **框架**: Express.js
- **数据库**: MySQL + Sequelize ORM
- **认证**: JWT (JSON Web Token)
- **支付**: 微信支付API
- **消息**: 微信订阅消息
- **其他**: axios, multer, cors, xml2js

### 前端
- **框架**: 微信小程序原生开发
- **UI**: 自定义组件 + WXSS
- **状态管理**: 全局App + 本地存储

## 项目结构

```
dazi3/
├── miniprogram/              # 微信小程序前端
│   ├── pages/
│   │   ├── index/           # 首页（帖子列表）
│   │   ├── post-detail/     # 帖子详情
│   │   ├── publish/         # 发布帖子
│   │   ├── profile/         # 个人中心
│   │   ├── messages/        # 消息中心
│   │   ├── login/           # 登录页
│   │   ├── search/          # 搜索页
│   │   ├── drafts/          # 草稿箱
│   │   ├── favorites/       # 我的收藏
│   │   ├── my-posts/        # 我的帖子
│   │   └── match-detail/    # 撮合详情
│   ├── components/          # 组件目录
│   ├── utils/               # 工具函数
│   ├── images/              # 图片资源
│   ├── app.js               # 小程序入口
│   ├── app.json             # 小程序配置
│   ├── app.wxss             # 全局样式
│   └── sitemap.json         # 站点地图
│
├── server/                   # Node.js后端
│   ├── config/              # 配置文件
│   │   └── config.js        # 系统配置
│   ├── controllers/         # 控制器
│   │   ├── authController.js    # 认证相关
│   │   ├── postController.js    # 帖子相关
│   │   ├── replyController.js   # 回复相关
│   │   ├── payController.js     # 支付相关
│   │   └── messageController.js # 消息相关
│   ├── middleware/          # 中间件
│   │   └── auth.js          # 认证中间件
│   ├── models/              # 数据模型
│   │   ├── index.js         # 数据库连接
│   │   ├── User.js          # 用户模型
│   │   ├── Post.js          # 帖子模型
│   │   ├── Reply.js         # 回复模型
│   │   ├── Match.js         # 撮合模型
│   │   ├── Favorite.js      # 收藏模型
│   │   ├── Message.js       # 消息模型
│   │   └── Order.js         # 订单模型
│   ├── routes/              # 路由
│   │   ├── auth.js
│   │   ├── posts.js
│   │   ├── replies.js
│   │   ├── pay.js
│   │   └── messages.js
│   ├── app.js               # 应用入口
│   └── package.json         # 依赖配置
│
└── README.md                # 项目说明
```

## 快速开始

### 环境要求
- Node.js >= 14.0.0
- MySQL >= 5.7
- 微信开发者工具
- 微信小程序账号
- 微信商户号（用于支付）

### 后端部署

1. **安装依赖**
```bash
cd server
npm install
```

2. **配置数据库和微信参数**

编辑 `server/config/config.js`：
```javascript
module.exports = {
  PORT: 3000,
  JWT_SECRET: 'your_jwt_secret_key_here',
  WECHAT: {
    APPID: 'your_wechat_appid',           // 小程序AppID
    SECRET: 'your_wechat_secret',         // 小程序Secret
    MCH_ID: 'your_merchant_id',           // 商户号
    MCH_KEY: 'your_merchant_key',         // 商户密钥
    NOTIFY_URL: 'http://your-domain.com/api/pay/notify'  // 支付回调地址
  },
  DATABASE: {
    host: 'localhost',
    user: 'root',
    password: 'your_password',
    database: 'dazi_db',
    port: 3306
  },
  POST_FEE: 5,       // 发帖费用
  MATCH_FEE: 5       // 撮合费用
};
```

3. **创建数据库**
```sql
CREATE DATABASE dazi_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

4. **启动服务**
```bash
npm start
# 或开发模式
npm run dev
```

服务启动后会自动创建数据表。

### 小程序部署

1. **导入项目**
   - 打开微信开发者工具
   - 导入 `miniprogram` 目录
   - 填入小程序AppID

2. **配置API地址**

编辑 `miniprogram/app.js`：
```javascript
globalData: {
  baseUrl: 'http://your-server-domain:3000/api'  // 修改为你的后端地址
}
```

3. **配置服务器域名**
   - 登录微信公众平台
   - 在「开发设置」->「服务器域名」中配置
   - request合法域名：你的后端API域名
   - uploadFile合法域名：你的后端API域名
   - downloadFile合法域名：你的后端API域名

4. **配置订阅消息**
   - 在微信公众平台申请订阅消息模板
   - 记录模板ID，替换代码中的模板ID

## API接口文档

### 认证接口
| 方法 | 路径 | 说明 | 认证 |
|------|------|------|------|
| POST | /api/auth/login | 微信登录 | 否 |
| GET  | /api/auth/user | 获取用户信息 | 是 |
| PUT  | /api/auth/user | 更新用户信息 | 是 |

### 帖子接口
| 方法 | 路径 | 说明 | 认证 |
|------|------|------|------|
| GET  | /api/posts | 获取帖子列表 | 是 |
| GET  | /api/posts/my | 获取我的帖子 | 是 |
| GET  | /api/posts/favorites | 获取我的收藏 | 是 |
| GET  | /api/posts/:id | 获取帖子详情 | 是 |
| POST | /api/posts | 创建帖子 | 是 |
| PUT  | /api/posts/:id | 更新帖子 | 是 |
| DELETE | /api/posts/:id | 删除帖子 | 是 |
| POST | /api/posts/:postId/favorite | 收藏/取消收藏 | 是 |

### 回复接口
| 方法 | 路径 | 说明 | 认证 |
|------|------|------|------|
| POST | /api/replies | 创建回复 | 是 |
| POST | /api/replies/:replyId/accept | 接受赴约 | 是 |
| POST | /api/replies/:replyId/delete | 删除回复 | 是 |
| POST | /api/replies/match/:matchId/missed | 标记爽约 | 是 |

### 支付接口
| 方法 | 路径 | 说明 | 认证 |
|------|------|------|------|
| POST | /api/pay/unified-order | 创建支付订单 | 是 |
| POST | /api/pay/notify | 支付回调通知 | 否 |
| GET  | /api/pay/matches | 获取我的撮合 | 是 |
| GET  | /api/pay/matches/:matchId | 获取撮合详情 | 是 |

### 消息接口
| 方法 | 路径 | 说明 | 认证 |
|------|------|------|------|
| GET  | /api/messages | 获取消息列表 | 是 |
| GET  | /api/messages/unread-count | 获取未读消息数 | 是 |
| POST | /api/messages/:messageId/read | 标记已读 | 是 |
| POST | /api/messages/read-all | 全部标记已读 | 是 |
| POST | /api/messages/subscribe-template | 保存订阅模板 | 是 |

## 业务流程

### 发布帖子流程
1. 用户在首页点击「发布」
2. 填写帖子信息（标题、内容、图片、地点、时间、人数等）
3. 可以「预览」查看发布效果
4. 可以「保存草稿」下次继续编辑
5. 点击「发布」确认支付5元
6. 支付成功后帖子上线

### 撮合流程
1. 用户B浏览帖子，点击回复留言
2. 用户A收到新回复消息通知
3. 用户A查看回复，点击「接受赴约」
4. 用户A支付5元撮合费用
5. 系统标识帖子为「已撮合」
6. 系统通知双方撮合成功
7. 双方可以查看对方联系方式（微信、电话）
8. 活动结束后，用户A可以标记「完成」或「爽约」
9. 如果标记爽约，用户B账号被限制发言7天

## 数据库表结构

### users 用户表
- id, openid, session_key, nickname, avatar, gender
- phone, wechat, location, latitude, longitude
- is_ban, ban_end_time, balance, subscribe_tmpl_ids

### posts 帖子表
- id, user_id, category, title, content, images
- location, latitude, longitude, area, city, start_time
- people_count, joined_count, status, view_count, like_count
- is_draft

### replies 回复表
- id, post_id, user_id, content, is_accepted, is_missed

### matches 撮合表
- id, post_id, reply_id, publisher_id, partner_id
- meet_time, meet_location, note, status
- publisher_paid, partner_paid

### favorites 收藏表
- id, user_id, post_id

### messages 消息表
- id, user_id, from_user_id, type, title, content
- related_id, is_read, is_notified

### orders 订单表
- id, order_no, user_id, type, related_id, amount
- pay_status, pay_time, transaction_id, prepay_id

## 注意事项

1. **微信支付配置**: 确保商户号和小程序绑定，配置正确的支付密钥和回调地址
2. **订阅消息**: 需要在微信公众平台申请模板并在代码中配置模板ID
3. **地理位置**: 需要在小程序后台配置地理位置权限
4. **用户隐私**: 联系方式仅在撮合成功后可见，注意保护用户隐私
5. **爽约机制**: 建议增加申诉机制，避免恶意标记

## 开发说明

- 后端服务默认运行在 3000 端口
- 数据库自动同步（`sequelize.sync({ alter: true })`），生产环境建议关闭
- 图片上传建议对接云存储（如阿里云OSS、腾讯云COS）
- 生产环境建议使用HTTPS

## License

MIT
