const app = getApp();
const util = require('../../utils/util.js');

Page({
  data: {
    favoriteList: [],
    page: 1,
    pageSize: 10,
    loading: false,
    noMore: false
  },

  onLoad() {
    this.loadFavorites();
  },

  onPullDownRefresh() {
    this.setData({
      page: 1,
      favoriteList: [],
      noMore: false
    });
    this.loadFavorites();
    wx.stopPullDownRefresh();
  },

  onReachBottom() {
    if (!this.data.loading && !this.data.noMore) {
      this.loadFavorites(true);
    }
  },

  loadFavorites(isLoadMore = false) {
    if (this.data.loading) return;

    this.setData({ loading: true });

    app.request({
      url: '/posts/favorites',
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
        favoriteList: isLoadMore ? [...this.data.favoriteList, ...list] : list,
        page: this.data.page + 1,
        loading: false,
        noMore: res.data.list.length < this.data.pageSize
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

  previewImage(e) {
    const src = e.currentTarget.dataset.src;
    const urls = e.currentTarget.dataset.urls;
    wx.previewImage({
      urls,
      current: src
    });
  }
});
