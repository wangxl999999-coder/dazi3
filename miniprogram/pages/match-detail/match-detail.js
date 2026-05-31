const app = getApp();
const util = require('../../utils/util.js');

Page({
  data: {
    matchId: null,
    match: null,
    currentUserId: null,
    isPublisher: false
  },

  onLoad(options) {
    if (options.id) {
      this.setData({ matchId: options.id });
      const userInfo = app.globalData.userInfo;
      if (userInfo) {
        this.setData({ currentUserId: userInfo.id });
      }
      this.loadMatchDetail();
    }
  },

  loadMatchDetail() {
    app.showLoading();

    app.request({
      url: `/pay/matches/${this.data.matchId}`
    }).then(res => {
      const match = {
        ...res.data,
        meet_time: res.data.meet_time ? util.formatTime(new Date(res.data.meet_time)) : '',
        created_at: util.formatDateTime(res.data.created_at)
      };
      
      const isPublisher = match.publisher_id === this.data.currentUserId;
      
      this.setData({
        match,
        isPublisher
      });
      
      app.hideLoading();
    }).catch(() => {
      app.hideLoading();
    });
  },

  copyWechat() {
    const match = this.data.match;
    const wechat = this.data.isPublisher ? match.partner?.wechat : match.publisher?.wechat;
    
    if (!wechat || wechat === '未设置') {
      app.showToast('对方未设置微信号');
      return;
    }
    
    wx.setClipboardData({
      data: wechat,
      success: () => {
        app.showToast('已复制微信号', 'success');
      }
    });
  },

  copyPhone() {
    const match = this.data.match;
    const phone = this.data.isPublisher ? match.partner?.phone : match.publisher?.phone;
    
    if (!phone || phone === '未设置') {
      app.showToast('对方未设置手机号');
      return;
    }
    
    wx.setClipboardData({
      data: phone,
      success: () => {
        app.showToast('已复制手机号', 'success');
      }
    });
  },

  callPhone() {
    const match = this.data.match;
    const phone = this.data.isPublisher ? match.partner?.phone : match.publisher?.phone;
    
    if (!phone || phone === '未设置') {
      app.showToast('对方未设置手机号');
      return;
    }
    
    wx.makePhoneCall({
      phoneNumber: phone
    });
  },

  completeMatch() {
    wx.showModal({
      title: '标记完成',
      content: '确认标记该活动已完成吗？',
      success: (res) => {
        if (res.confirm) {
          this.doComplete();
        }
      }
    });
  },

  doComplete() {
    app.showLoading();
    app.request({
      url: `/pay/matches/${this.data.matchId}/complete`,
      method: 'POST'
    }).then(() => {
      app.hideLoading();
      app.showToast('标记成功', 'success');
      this.loadMatchDetail();
    }).catch(() => {
      app.hideLoading();
    });
  },

  markMissed() {
    wx.showModal({
      title: '标记爽约',
      content: '确认标记对方爽约吗？标记后对方账号将被限制发言7天。',
      confirmText: '确认标记',
      confirmColor: '#f44336',
      success: (res) => {
        if (res.confirm) {
          this.doMarkMissed();
        }
      }
    });
  },

  doMarkMissed() {
    app.showLoading();
    app.request({
      url: `/replies/match/${this.data.matchId}/missed`,
      method: 'POST'
    }).then(() => {
      app.hideLoading();
      app.showToast('标记成功', 'success');
      this.loadMatchDetail();
    }).catch(() => {
      app.hideLoading();
    });
  }
});
