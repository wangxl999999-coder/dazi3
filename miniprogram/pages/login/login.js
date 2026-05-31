const app = getApp();

Page({
  data: {},

  onLoad(options) {
    const token = wx.getStorageSync('token');
    if (token) {
      wx.switchTab({
        url: '/pages/index/index'
      });
    }
  },

  handleLogin() {
    const that = this;
    wx.showLoading({
      title: '登录中...'
    });

    wx.login({
      success(res) {
        if (res.code) {
          that.doLogin(res.code);
        } else {
          wx.hideLoading();
          wx.showToast({
            title: '登录失败',
            icon: 'none'
          });
        }
      },
      fail() {
        wx.hideLoading();
        wx.showToast({
          title: '登录失败',
          icon: 'none'
        });
      }
    });
  },

  doLogin(code) {
    app.request({
      url: '/auth/login',
      method: 'POST',
      data: { code }
    }).then(res => {
      wx.hideLoading();
      
      wx.setStorageSync('token', res.data.token);
      wx.setStorageSync('userInfo', res.data.user);
      app.globalData.token = res.data.token;
      app.globalData.userInfo = res.data.user;

      wx.showToast({
        title: '登录成功',
        icon: 'success'
      });

      setTimeout(() => {
        wx.switchTab({
          url: '/pages/index/index'
        });
      }, 1000);
    }).catch(err => {
      wx.hideLoading();
      console.error('登录失败:', err);
    });
  }
});
