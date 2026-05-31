const app = getApp();
const util = require('../../utils/util.js');

Page({
  data: {
    postId: null,
    post: null,
    isOwner: false,
    replyContent: '',
    replyId: null
  },

  onLoad(options) {
    if (options.id) {
      this.setData({ postId: options.id });
      this.getPostDetail();
    }
  },

  onShow() {
    if (this.data.postId) {
      this.getPostDetail();
    }
  },

  getPostDetail() {
    app.showLoading();
    
    app.request({
      url: `/posts/${this.data.postId}`
    }).then(res => {
      const post = {
        ...res.data,
        created_at: util.formatDateTime(res.data.created_at),
        replies: (res.data.replies || []).map(r => ({
          ...r,
          created_at: util.formatDateTime(r.created_at)
        }))
      };

      const userInfo = app.globalData.userInfo;
      const isOwner = userInfo && userInfo.id === post.user_id;

      this.setData({
        post,
        isOwner
      });
      
      app.hideLoading();
    }).catch(() => {
      app.hideLoading();
    });
  },

  previewImage(e) {
    const src = e.currentTarget.dataset.src;
    const urls = this.data.post.images;
    wx.previewImage({
      urls,
      current: src
    });
  },

  toggleFavorite() {
    const post = this.data.post;
    
    app.request({
      url: `/posts/${post.id}/favorite`,
      method: 'POST'
    }).then(res => {
      post.is_favorite = res.data.is_favorite;
      post.like_count = post.is_favorite ? post.like_count + 1 : post.like_count - 1;
      this.setData({ post });
      app.showToast(post.is_favorite ? '收藏成功' : '已取消收藏');
    }).catch(() => {});
  },

  sharePost() {
    wx.showShareMenu({
      withShareTicket: true,
      menus: ['shareAppMessage', 'shareTimeline']
    });
  },

  onReplyInput(e) {
    this.setData({
      replyContent: e.detail.value
    });
  },

  submitReply() {
    if (!this.data.replyContent.trim()) {
      return;
    }

    app.showLoading('发送中...');

    app.request({
      url: '/replies',
      method: 'POST',
      data: {
        postId: this.data.postId,
        content: this.data.replyContent.trim()
      }
    }).then(() => {
      app.hideLoading();
      this.setData({ replyContent: '' });
      app.showToast('发送成功', 'success');
      this.getPostDetail();
    }).catch(() => {
      app.hideLoading();
    });
  },

  acceptReply(e) {
    const replyId = e.currentTarget.dataset.id;
    
    wx.showModal({
      title: '接受赴约',
      content: '确认接受该用户的赴约请求吗？接受后需要支付5元撮合费用。',
      success: (res) => {
        if (res.confirm) {
          this.doAcceptReply(replyId);
        }
      }
    });
  },

  doAcceptReply(replyId) {
    app.showLoading();

    app.request({
      url: `/replies/${replyId}/accept`,
      method: 'POST'
    }).then(res => {
      app.hideLoading();
      this.setData({ matchId: res.data.id });
      this.payForMatch(res.data.id);
    }).catch(() => {
      app.hideLoading();
    });
  },

  payForMatch(matchId) {
    app.request({
      url: '/pay/unified-order',
      method: 'POST',
      data: {
        type: 'match',
        relatedId: matchId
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
          app.showToast('撮合成功', 'success');
          setTimeout(() => {
            this.getPostDetail();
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
      app.showToast('撮合成功', 'success');
      setTimeout(() => {
        this.getPostDetail();
      }, 1500);
    }).catch(() => {});
  },

  editPost() {
    wx.navigateTo({
      url: `/pages/publish/publish?postId=${this.data.postId}`
    });
  },

  deletePost() {
    wx.showModal({
      title: '删除帖子',
      content: '确定要删除该帖子吗？',
      confirmText: '删除',
      confirmColor: '#ff6b6b',
      success: (res) => {
        if (res.confirm) {
          this.doDeletePost();
        }
      }
    });
  },

  doDeletePost() {
    app.showLoading('删除中...');

    app.request({
      url: `/posts/${this.data.postId}`,
      method: 'DELETE'
    }).then(() => {
      app.hideLoading();
      app.showToast('删除成功', 'success');
      setTimeout(() => {
        wx.navigateBack();
      }, 1500);
    }).catch(() => {
      app.hideLoading();
    });
  },

  onShareAppMessage() {
    const post = this.data.post;
    return {
      title: post ? post.title : '快来一起组队吧',
      path: `/pages/post-detail/post-detail?id=${this.data.postId}`
    };
  },

  onShareTimeline() {
    const post = this.data.post;
    return {
      title: post ? post.title : '快来一起组队吧',
      query: `id=${this.data.postId}`
    };
  }
});
