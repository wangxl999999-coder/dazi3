const app = getApp();
const util = require('../../utils/util.js');

Page({
  data: {
    keyword: '',
    postList: [],
    loading: false,
    hasSearched: false
  },

  onLoad() {
    this.setData({ keyword: '' });
  },

  onKeywordInput(e) {
    this.setData({ keyword: e.detail.value });
  },

  doSearch() {
    if (!this.data.keyword.trim()) {
      app.showToast('请输入搜索关键词');
      return;
    }

    this.setData({ loading: true, hasSearched: true });

    app.request({
      url: '/posts',
      data: {
        keyword: this.data.keyword.trim(),
        page: 1,
        pageSize: 50
      }
    }).then(res => {
      const list = res.data.list.map(item => ({
        ...item,
        created_at: util.formatDateTime(item.created_at)
      }));
      this.setData({
        postList: list,
        loading: false
      });
    }).catch(() => {
      this.setData({ loading: false });
    });
  },

  goToDetail(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/post-detail/post-detail?id=${id}`
    });
  },

  clearKeyword() {
    this.setData({
      keyword: '',
      postList: [],
      hasSearched: false
    });
  }
});
