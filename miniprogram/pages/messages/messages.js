const app = getApp();
const util = require('../../utils/util.js');

Page({
  data: {
    currentTab: 0,
    messageList: [],
    matchList: [],
    currentUserId: null,
    loading: false,
    page: 1,
    pageSize: 20,
    noMore: false
  },

  onLoad() {
    const userInfo = app.globalData.userInfo;
    if (userInfo) {
      this.setData({ currentUserId: userInfo.id });
    }
    this.loadData();
  },

  onShow() {
    this.refreshData();
  },

  onPullDownRefresh() {
    this.refreshData();
  },

  onReachBottom() {
    if (!this.data.loading && !this.data.noMore) {
      this.loadData(true);
    }
  },

  switchTab(e) {
    const index = parseInt(e.currentTarget.dataset.index);
    this.setData({ currentTab: index });
    if (this.data.currentTab === index) {
      this.refreshData();
    }
  },

  refreshData() {
    this.setData({
      page: 1,
      messageList: [],
      matchList: [],
      noMore: false
    });
    this.loadData();
    wx.stopPullDownRefresh();
  },

  loadData(isLoadMore = false) {
    if (this.data.currentTab === 0) {
      this.loadMessages(isLoadMore);
    } else {
      this.loadMatches(isLoadMore);
    }
  },

  loadMessages(isLoadMore = false) {
    if (this.data.loading) return;

    this.setData({ loading: true });

    app.request({
      url: '/messages',
      data: {
        page: this.data.page,
        pageSize: this.data.pageSize
      }
    }).then(res => {
      const list = res.data.list.map(item => ({
        ...item,
        created_at: util.formatDateTime(item.created_at)
      }));

      this.setData({
        messageList: isLoadMore ? [...this.data.messageList, ...list] : list,
        page: this.data.page + 1,
        loading: false,
        noMore: res.data.list.length < this.data.pageSize
      });
    }).catch(() => {
      this.setData({ loading: false });
    });
  },

  loadMatches(isLoadMore = false) {
    if (this.data.loading) return;

    this.setData({ loading: true });

    app.request({
      url: '/pay/matches',
      data: {
        page: this.data.page,
        pageSize: this.data.pageSize
      }
    }).then(res => {
      const list = res.data.list.map(item => ({
        ...item,
        meet_time: item.meet_time ? util.formatTime(new Date(item.meet_time)) : ''
      }));

      this.setData({
        matchList: isLoadMore ? [...this.data.matchList, ...list] : list,
        page: this.data.page + 1,
        loading: false,
        noMore: res.data.list.length < this.data.pageSize
      });
    }).catch(() => {
      this.setData({ loading: false });
    });
  },

  viewMessage(e) {
    const item = e.currentTarget.dataset.item;
    
    app.request({
      url: `/messages/${item.id}/read`,
      method: 'POST'
    }).then(() => {
      const list = this.data.messageList.map(msg => {
        if (msg.id === item.id) {
          return { ...msg, is_read: true };
        }
        return msg;
      });
      this.setData({ messageList: list });
    }).catch(() => {});

    if (item.related_id && item.type === 'match') {
      wx.navigateTo({
        url: `/pages/match-detail/match-detail?id=${item.related_id}`
      });
    } else if (item.related_id && item.type === 'reply') {
      wx.navigateTo({
        url: `/pages/post-detail/post-detail?id=${item.related_id}`
      });
    }
  },

  viewMatch(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/match-detail/match-detail?id=${id}`
    });
  },

  isPublisher(item) {
    return item.publisher_id === this.data.currentUserId;
  },

  completeMatch(e) {
    wx.showModal({
      title: '标记完成',
      content: '确认标记该活动已完成吗？',
      success: (res) => {
        if (res.confirm) {
          this.doCompleteMatch(e.currentTarget.dataset.id);
        }
      }
    });
  },

  doCompleteMatch(id) {
    app.showLoading();
    app.request({
      url: `/pay/matches/${id}/complete`,
      method: 'POST'
    }).then(() => {
      app.hideLoading();
      app.showToast('标记成功', 'success');
      this.refreshData();
    }).catch(() => {
      app.hideLoading();
    });
  },

  markMissed(e) {
    wx.showModal({
      title: '标记爽约',
      content: '确认标记对方爽约吗？标记后对方账号将被限制发言7天。',
      confirmText: '确认标记',
      confirmColor: '#f44336',
      success: (res) => {
        if (res.confirm) {
          this.doMarkMissed(e.currentTarget.dataset.id);
        }
      }
    });
  },

  doMarkMissed(id) {
    app.showLoading();
    app.request({
      url: `/replies/match/${id}/missed`,
      method: 'POST'
    }).then(() => {
      app.hideLoading();
      app.showToast('标记成功', 'success');
      this.refreshData();
    }).catch(() => {
      app.hideLoading();
    });
  }
});
