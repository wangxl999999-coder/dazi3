const util = require('../../utils/util.js');

Page({
  data: {
    drafts: []
  },

  onLoad() {
    this.loadDrafts();
  },

  onShow() {
    this.loadDrafts();
  },

  loadDrafts() {
    const drafts = wx.getStorageSync('postDrafts') || [];
    this.setData({ drafts });
  },

  editDraft(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/publish/publish?draftId=${id}`
    });
  },

  deleteDraft(e) {
    const id = e.currentTarget.dataset.id;
    wx.showModal({
      title: '删除草稿',
      content: '确定删除该草稿吗？',
      success: (res) => {
        if (res.confirm) {
          let drafts = wx.getStorageSync('postDrafts') || [];
          drafts = drafts.filter(d => d.id != id);
          wx.setStorageSync('postDrafts', drafts);
          this.loadDrafts();
          wx.showToast({ title: '已删除', icon: 'success' });
        }
      }
    });
  },

  clearDrafts() {
    if (this.data.drafts.length === 0) return;
    wx.showModal({
      title: '清空草稿',
      content: '确定清空所有草稿吗？',
      success: (res) => {
        if (res.confirm) {
          wx.removeStorageSync('postDrafts');
          this.setData({ drafts: [] });
          wx.showToast({ title: '已清空', icon: 'success' });
        }
      }
    });
  }
});
