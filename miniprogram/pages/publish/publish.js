const app = getApp();
const util = require('../../utils/util.js');

Page({
  data: {
    categories: ['综合', '演出', '沙龙', '吃鸡', '健身', '台球'],
    categoryIndex: 0,
    title: '',
    content: '',
    images: [],
    location: '',
    latitude: null,
    longitude: null,
    date: '',
    time: '',
    peopleCount: 1,
    isPreview: false,
    drafts: [],
    postId: null
  },

  onLoad(options) {
    this.loadDrafts();
    if (options.draftId) {
      this.loadDraftById(options.draftId);
    }
  },

  onCategoryChange(e) {
    this.setData({
      categoryIndex: parseInt(e.detail.value)
    });
  },

  onTitleInput(e) {
    this.setData({
      title: e.detail.value
    });
  },

  onContentInput(e) {
    this.setData({
      content: e.detail.value
    });
  },

  chooseImage() {
    const that = this;
    wx.chooseMedia({
      count: 9 - this.data.images.length,
      mediaType: ['image'],
      sourceType: ['album', 'camera'],
      success(res) {
        const images = res.tempFiles.map(file => file.tempFilePath);
        that.setData({
          images: [...that.data.images, ...images]
        });
      }
    });
  },

  deleteImage(e) {
    const index = e.currentTarget.dataset.index;
    const images = [...this.data.images];
    images.splice(index, 1);
    this.setData({ images });
  },

  chooseLocation() {
    const that = this;
    wx.chooseLocation({
      success(res) {
        that.setData({
          location: res.name || res.address,
          latitude: res.latitude,
          longitude: res.longitude
        });
      }
    });
  },

  onDateChange(e) {
    this.setData({
      date: e.detail.value
    });
  },

  onTimeChange(e) {
    this.setData({
      time: e.detail.value
    });
  },

  changePeople(e) {
    const type = e.currentTarget.dataset.type;
    let count = this.data.peopleCount;
    if (type === 'plus') {
      count = Math.min(10, count + 1);
    } else {
      count = Math.max(1, count - 1);
    }
    this.setData({
      peopleCount: count
    });
  },

  togglePreview() {
    this.setData({
      isPreview: !this.data.isPreview
    });
  },

  saveDraft() {
    const draft = {
      id: Date.now(),
      categoryIndex: this.data.categoryIndex,
      title: this.data.title,
      content: this.data.content,
      images: this.data.images,
      location: this.data.location,
      latitude: this.data.latitude,
      longitude: this.data.longitude,
      date: this.data.date,
      time: this.data.time,
      peopleCount: this.data.peopleCount,
      createTime: util.formatTime(new Date())
    };

    let drafts = wx.getStorageSync('postDrafts') || [];
    drafts.unshift(draft);
    wx.setStorageSync('postDrafts', drafts);

    this.setData({ drafts });
    app.showToast('草稿已保存');
  },

  loadDrafts() {
    const drafts = wx.getStorageSync('postDrafts') || [];
    this.setData({ drafts });
  },

  loadDraft(e) {
    const item = e.currentTarget.dataset.item;
    this.setData({
      categoryIndex: item.categoryIndex,
      title: item.title,
      content: item.content,
      images: item.images,
      location: item.location,
      latitude: item.latitude,
      longitude: item.longitude,
      date: item.date,
      time: item.time,
      peopleCount: item.peopleCount
    });
  },

  loadDraftById(draftId) {
    const drafts = wx.getStorageSync('postDrafts') || [];
    const draft = drafts.find(d => d.id == draftId);
    if (draft) {
      this.setData({
        categoryIndex: draft.categoryIndex,
        title: draft.title,
        content: draft.content,
        images: draft.images,
        location: draft.location,
        latitude: draft.latitude,
        longitude: draft.longitude,
        date: draft.date,
        time: draft.time,
        peopleCount: draft.peopleCount
      });
    }
  },

  clearDrafts() {
    wx.showModal({
      title: '提示',
      content: '确定要清空所有草稿吗？',
      success: (res) => {
        if (res.confirm) {
          wx.removeStorageSync('postDrafts');
          this.setData({ drafts: [] });
          app.showToast('已清空');
        }
      }
    });
  },

  submitPost() {
    if (this.data.isPreview) {
      this.doSubmit();
    } else {
      this.validateAndPreview();
    }
  },

  validateAndPreview() {
    if (!this.data.title.trim()) {
      app.showToast('请输入标题');
      return;
    }
    if (!this.data.content.trim()) {
      app.showToast('请输入内容');
      return;
    }
    if (this.data.title.trim().length < 5) {
      app.showToast('标题至少5个字');
      return;
    }
    this.setData({ isPreview: true });
  },

  doSubmit() {
    wx.showModal({
      title: '发布确认',
      content: '发布帖子需要支付5元费用，确定发布吗？',
      success: (res) => {
        if (res.confirm) {
          this.createPost();
        }
      }
    });
  },

  createPost() {
    app.showLoading('创建中...');

    const postData = {
      category: this.data.categories[this.data.categoryIndex],
      title: this.data.title,
      content: this.data.content,
      images: this.data.images,
      location: this.data.location,
      latitude: this.data.latitude,
      longitude: this.data.longitude,
      area: '朝阳区',
      city: '北京',
      start_time: this.data.date && this.data.time ? `${this.data.date} ${this.data.time}:00` : null,
      people_count: this.data.peopleCount,
      is_draft: false
    };

    app.request({
      url: '/posts',
      method: 'POST',
      data: postData
    }).then(res => {
      app.hideLoading();
      this.setData({ postId: res.data.id });
      this.payForPost(res.data.id);
    }).catch(() => {
      app.hideLoading();
    });
  },

  payForPost(postId) {
    app.request({
      url: '/pay/unified-order',
      method: 'POST',
      data: {
        type: 'post',
        relatedId: postId
      }
    }).then(res => {
      const payData = res.data;
      if (payData.devMode) {
        this.simulatePay(payData.orderId);
        return;
      }
      wx.requestPayment({
        timeStamp: payData.timeStamp,
        nonceStr: payData.nonceStr,
        package: payData.package,
        signType: payData.signType,
        paySign: payData.paySign,
        success: () => {
          app.showToast('发布成功', 'success');
          this.removeDraft();
          setTimeout(() => {
            wx.switchTab({
              url: '/pages/index/index'
            });
          }, 1500);
        },
        fail: () => {
          app.showToast('支付取消');
        }
      });
    }).catch(() => {});
  },

  simulatePay(orderId) {
    app.request({
      url: `/pay/simulate-pay/${orderId}`,
      method: 'POST'
    }).then(() => {
      app.showToast('发布成功', 'success');
      this.removeDraft();
      setTimeout(() => {
        wx.switchTab({
          url: '/pages/index/index'
        });
      }, 1500);
    }).catch(() => {});
  },

  removeDraft() {
    let drafts = wx.getStorageSync('postDrafts') || [];
    drafts = drafts.filter(d => {
      return !(d.title === this.data.title && d.content === this.data.content);
    });
    wx.setStorageSync('postDrafts', drafts);
  },

  onShareAppMessage() {
    return {
      title: this.data.title || '快来和我一起组队吧',
      path: '/pages/index/index'
    };
  }
});
