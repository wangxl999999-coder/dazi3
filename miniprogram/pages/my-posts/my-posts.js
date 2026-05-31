const app = getApp();
const util = require('../../utils/util.js');

Page({
  data: {
    postList: [],
    page: 1,
    pageSize: 10,
    loading: false,
    noMore: false,
    currentStatus: 'all',
    statusOptions: [
      { key: 'all', label: '全部' },
      { key: 'active', label: '进行中' },
      { key: 'matched', label: '已撮合' },
      { key: 'completed', label: '已完成' },
      { key: 'draft', label: '草稿' }
    ]
  },

  onLoad() {
    this.loadPosts();
  },

  onShow() {
    if (this.data.postList.length > 0) {
      this.refreshList();
    }
  },

  onPullDownRefresh() {
    this.refreshList();
  },

  onReachBottom() {
    if (!this.data.loading && !this.data.noMore) {
      this.loadPosts(true);
    }
  },

  switchStatus(e) {
    const status = e.currentTarget.dataset.status;
    this.setData({
      currentStatus: status,
      page: 1,
      postList: [],
      noMore: false
    });
    this.loadPosts();
  },

  refreshList() {
    this.setData({
      page: 1,
      postList: [],
      noMore: false
    });
    this.loadPosts();
    wx.stopPullDownRefresh();
  },

  loadPosts(isLoadMore = false) {
    if (this.data.loading) return;

    this.setData({ loading: true });

    const params = {
      page: this.data.page,
      pageSize: this.data.pageSize
    };
    if (this.data.currentStatus !== 'all') {
      params.status = this.data.currentStatus;
    }

    app.request({
      url: '/posts/my',
      data: params
    }).then(res => {
      const list = res.data.list.map(item => ({
        ...item,
        created_at: util.formatDateTime(item.created_at),
        statusText: this.getStatusText(item.status)
      }));

      this.setData({
        postList: isLoadMore ? [...this.data.postList, ...list] : list,
        page: this.data.page + 1,
        loading: false,
        noMore: res.data.list.length < this.data.pageSize
      });
    }).catch(() => {
      this.setData({ loading: false });
    });
  },

  getStatusText(status) {
    const map = {
      'draft': '草稿',
      'pending': '待支付',
      'active': '进行中',
      'matched': '已撮合',
      'completed': '已完成',
      'cancelled': '已取消'
    };
    return map[status] || status;
  },

  goToDetail(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/post-detail/post-detail?id=${id}`
    });
  },

  editPost(e) {
    const id = e.currentTarget.dataset.id;
    const item = this.data.postList.find(p => p.id === id);
    if (item && item.status === 'draft') {
      wx.navigateTo({
        url: `/pages/publish/publish?postId=${id}`
      });
    } else {
      wx.navigateTo({
        url: `/pages/post-detail/post-detail?id=${id}`
      });
    }
  },

  deletePost(e) {
    const id = e.currentTarget.dataset.id;
    wx.showModal({
      title: '删除帖子',
      content: '确定删除该帖子吗？',
      confirmColor: '#ff6b6b',
      success: (res) => {
        if (res.confirm) {
          this.doDelete(id);
        }
      }
    });
  },

  doDelete(id) {
    app.showLoading('删除中...');
    app.request({
      url: `/posts/${id}`,
      method: 'DELETE'
    }).then(() => {
      app.hideLoading();
      app.showToast('删除成功', 'success');
      this.refreshList();
    }).catch(() => {
      app.hideLoading();
    });
  }
});
