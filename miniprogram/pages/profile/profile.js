const app = getApp();
const util = require('../../utils/util.js');

Page({
  data: {
    userInfo: {},
    stats: {
      post_count: 0,
      match_count: 0,
      favorite_count: 0
    }
  },

  onLoad() {
    this.loadUserInfo();
    this.loadStats();
  },

  onShow() {
    this.loadUserInfo();
    this.loadStats();
  },

  loadUserInfo() {
    const userInfo = app.globalData.userInfo || wx.getStorageSync('userInfo') || {};
    if (userInfo.ban_end_time) {
      userInfo.ban_end_time = util.formatTime(new Date(userInfo.ban_end_time));
    }
    this.setData({ userInfo });

    app.request({
      url: '/auth/user'
    }).then(res => {
      this.setData({ userInfo: res.data });
      app.globalData.userInfo = res.data;
      wx.setStorageSync('userInfo', res.data);
    }).catch(() => {});
  },

  loadStats() {
    Promise.all([
      app.request({ url: '/posts/my?pageSize=1' }).catch(() => ({ data: { total: 0 } })),
      app.request({ url: '/posts/favorites?pageSize=1' }).catch(() => ({ data: { total: 0 } })),
      app.request({ url: '/pay/matches?pageSize=1' }).catch(() => ({ data: { total: 0 } }))
    ]).then(results => {
      this.setData({
        stats: {
          post_count: results[0]?.data?.total || 0,
          match_count: results[2]?.data?.total || 0,
          favorite_count: results[1]?.data?.total || 0
        }
      });
    });
  },

  chooseAvatar() {
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        const avatar = res.tempFiles[0].tempFilePath;
        this.updateUserInfo({ avatar });
      }
    });
  },

  editProfile() {
    wx.showModal({
      title: '编辑资料',
      editable: true,
      placeholderText: '请输入新昵称',
      success: (res) => {
        if (res.confirm && res.content) {
          this.updateUserInfo({ nickname: res.content });
        }
      }
    });
  },

  updateUserInfo(data) {
    app.request({
      url: '/auth/user',
      method: 'PUT',
      data
    }).then(res => {
      this.setData({ userInfo: res.data });
      app.globalData.userInfo = res.data;
      wx.setStorageSync('userInfo', res.data);
      app.showToast('更新成功', 'success');
    }).catch(() => {});
  },

  goMyPosts() {
    wx.navigateTo({
      url: '/pages/my-posts/my-posts'
    });
  },

  goMyFavorites() {
    wx.navigateTo({
      url: '/pages/favorites/favorites'
    });
  },

  goMyMatches() {
    wx.switchTab({
      url: '/pages/messages/messages'
    });
    setTimeout(() => {
      const pages = getCurrentPages();
      const currentPage = pages[pages.length - 1];
      if (currentPage && currentPage.setData) {
        currentPage.setData({ currentTab: 1 });
        currentPage.refreshData();
      }
    }, 100);
  },

  goDrafts() {
    wx.navigateTo({
      url: '/pages/drafts/drafts'
    });
  },

  goSettings() {
    wx.navigateTo({
      url: '/pages/settings/settings'
    });
  },

  shareApp() {
    wx.showShareMenu({
      withShareTicket: true,
      menus: ['shareAppMessage', 'shareTimeline']
    });
    app.showToast('请点击右上角分享');
  },

  generatePoster() {
    wx.showLoading('生成中...');
    setTimeout(() => {
      wx.hideLoading();
      wx.previewImage({
        urls: ['https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=%E5%90%8C%E5%9F%8E%E6%90%AD%E5%AD%90%20%E6%89%BE%E5%88%B0%E5%90%8C%E5%BF%97%E9%81%93%E5%90%88%E7%9A%84%E4%BC%99%E4%BC%B4%20%E7%BA%A2%E8%89%B2%E4%B8%BB%E9%A2%98%E6%B5%B7%E6%8A%A5&image_size=poster_4_3'],
        current: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=%E5%90%8C%E5%9F%8E%E6%90%AD%E5%AD%90%20%E6%89%BE%E5%88%B0%E5%90%8C%E5%BF%97%E9%81%93%E5%90%88%E7%9A%84%E4%BC%99%E4%BC%B4%20%E7%BA%A2%E8%89%B2%E4%B8%BB%E9%A2%98%E6%B5%B7%E6%8A%A5&image_size=poster_4_3'
      });
    }, 500);
  },

  subscribeMessage() {
    const tmplIds = [
      'your_template_id_1',
      'your_template_id_2',
      'your_template_id_3'
    ];
    
    wx.requestSubscribeMessage({
      tmplIds,
      success: (res) => {
        const acceptedIds = [];
        tmplIds.forEach(id => {
          if (res[id] === 'accept') {
            acceptedIds.push(id);
          }
        });
        
        app.request({
          url: '/messages/subscribe-template',
          method: 'POST',
          data: { tmplIds: acceptedIds }
        }).then(() => {
          app.showToast('订阅成功', 'success');
        }).catch(() => {});
      },
      fail: (err) => {
        console.error('订阅失败:', err);
      }
    });
  },

  contactService() {
    wx.openCustomerServiceChat({
      extInfo: { url: '' },
      corpId: 'your_corp_id',
      success() {
        console.log('打开客服成功');
      }
    });
  },

  aboutUs() {
    wx.showModal({
      title: '关于同城搭子',
      content: '同城搭子 v1.0.0\n\n找到志同道合的伙伴，一起玩耍！\n\n让城市不再孤单，让生活更加精彩。',
      showCancel: false,
      confirmText: '知道了'
    });
  },

  logout() {
    wx.showModal({
      title: '退出登录',
      content: '确定要退出登录吗？',
      success: (res) => {
        if (res.confirm) {
          wx.removeStorageSync('token');
          wx.removeStorageSync('userInfo');
          app.globalData.token = null;
          app.globalData.userInfo = null;
          wx.redirectTo({
            url: '/pages/login/login'
          });
        }
      }
    });
  },

  onShareAppMessage() {
    return {
      title: '同城搭子 - 找到志同道合的伙伴',
      path: '/pages/index/index',
      imageUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=%E5%90%8C%E5%9F%8E%E6%90%AD%E5%AD%90%20%E7%A4%BE%E4%BA%A4%E5%B9%B3%E5%8F%B0%E5%88%86%E4%BA%AB%E5%9B%BE&image_size=square'
    };
  },

  onShareTimeline() {
    return {
      title: '同城搭子 - 找到志同道合的伙伴',
      query: '',
      imageUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=%E5%90%8C%E5%9F%8E%E6%90%AD%E5%AD%90%20%E7%A4%BE%E4%BA%A4%E5%B9%B3%E5%8F%B0%E5%88%86%E4%BA%AB%E5%9B%BE&image_size=square'
    };
  }
});
