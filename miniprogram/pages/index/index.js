const app = getApp();
const util = require('../../utils/util.js');

Page({
  data: {
    categories: ['全部', '综合', '演出', '沙龙', '吃鸡', '健身', '台球'],
    currentCategory: '全部',
    areas: ['全部区域', '东城区', '西城区', '朝阳区', '海淀区', '丰台区'],
    currentArea: '全部区域',
    areaIndex: 0,
    sortOptions: ['最新发布', '距离最近', '人数最多', '时间最近'],
    currentSort: '最新发布',
    sortIndex: 0,
    sortBy: 'time',
    postList: [],
    page: 1,
    pageSize: 10,
    loading: false,
    noMore: false,
    latitude: null,
    longitude: null
  },

  onLoad() {
    this.getLocation();
    this.getPostList();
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
      this.getPostList(true);
    }
  },

  getLocation() {
    wx.getLocation({
      type: 'gcj02',
      success: (res) => {
        this.setData({
          latitude: res.latitude,
          longitude: res.longitude
        });
      },
      fail: () => {
        console.log('获取位置失败');
      }
    });
  },

  onSearchTap() {
    wx.navigateTo({
      url: '/pages/search/search'
    });
  },

  onCategoryChange(e) {
    const category = e.currentTarget.dataset.category;
    this.setData({
      currentCategory: category
    });
    this.refreshList();
  },

  onAreaChange(e) {
    const index = e.detail.value;
    this.setData({
      areaIndex: index,
      currentArea: this.data.areas[index]
    });
    this.refreshList();
  },

  onSortChange(e) {
    const index = e.detail.value;
    let sortBy = 'time';
    if (index === 1) sortBy = 'distance';
    else if (index === 2) sortBy = 'people';
    else if (index === 3) sortBy = 'time';
    
    this.setData({
      sortIndex: index,
      currentSort: this.data.sortOptions[index],
      sortBy
    });
    this.refreshList();
  },

  refreshList() {
    this.setData({
      page: 1,
      postList: [],
      noMore: false
    });
    this.getPostList();
    wx.stopPullDownRefresh();
  },

  getPostList(isLoadMore = false) {
    if (this.data.loading) return;

    this.setData({ loading: true });

    const params = {
      category: this.data.currentCategory === '全部' ? '' : this.data.currentCategory,
      area: this.data.currentArea === '全部区域' ? '' : this.data.currentArea,
      sortBy: this.data.sortBy,
      page: this.data.page,
      pageSize: this.data.pageSize,
      latitude: this.data.latitude,
      longitude: this.data.longitude
    };

    app.request({
      url: '/posts',
      data: params
    }).then(res => {
      const list = res.data.list.map(item => ({
        ...item,
        created_at: util.formatDateTime(item.created_at)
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

  goToDetail(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/post-detail/post-detail?id=${id}`
    });
  },

  previewImage(e) {
    const src = e.currentTarget.dataset.src;
    wx.previewImage({
      urls: [src],
      current: src
    });
  }
});
