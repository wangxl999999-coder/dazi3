# 图片资源说明

本目录存放小程序所需的图片资源，请按照以下文件名准备图片：

## TabBar 图标（81px × 81px）

- `home.png` - 首页图标（未选中）
- `home-active.png` - 首页图标（选中）
- `publish.png` - 发布图标（未选中）
- `publish-active.png` - 发布图标（选中）
- `message.png` - 消息图标（未选中）
- `message-active.png` - 消息图标（选中）
- `profile.png` - 我的图标（未选中）
- `profile-active.png` - 我的图标（选中）

## 其他图片

- `default-avatar.png` - 默认头像（100px × 100px）
- `logo.png` - 应用Logo（可选）

## 图标设计建议

1. **尺寸规范**:
   - TabBar 图标：81px × 81px
   - 常规图标：建议使用 2x 或 3x 图
   - 头像占位图：至少 100px × 100px

2. **颜色规范**:
   - 未选中状态：#999999（灰色）
   - 选中状态：#ff6b6b（主题红色）

3. **格式要求**:
   - 格式：PNG（支持透明）
   - 背景：透明

## 免费图标资源推荐

- 阿里巴巴矢量图标库：https://www.iconfont.cn/
- IconPark：https://iconpark.oceanengine.com/
- Flaticon：https://www.flaticon.com/

## 临时方案

在准备好图标文件之前，可以：
1. 使用在线图标生成工具
2. 在 iconfont 搜索下载相关图标
3. 暂时注释掉 app.json 中的 tabBar 图标配置，仅显示文字
