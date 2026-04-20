import api from '../../utils/api';

const getUserIdFromStorage = () => {
  let userInfo = wx.getStorageSync('userInfo');
  if (!userInfo) return null;
  if (typeof userInfo === 'string') {
    try {
      userInfo = JSON.parse(userInfo);
    } catch (e) {
      return null;
    }
  }
  return userInfo.userId || userInfo.id || (userInfo.data && (userInfo.data.userId || userInfo.data.id)) || null;
};

Page({
  data: {
    type: 'brand',
    id: null,
    detail: null,
    isLoading: false
  },

  onLoad(options) {
    const type = options.type === 'tenant' ? 'tenant' : 'brand';
    const id = Number(options.id || 0);
    this.setData({ type, id });
    wx.setNavigationBarTitle({
      title: type === 'brand' ? '品牌详情' : '租户详情'
    });

    if (!id) {
      wx.showToast({ title: '参数错误', icon: 'none' });
      return;
    }
    this.loadDetail();
  },

  loadDetail() {
    const { type, id } = this.data;
    this.setData({ isLoading: true });
    const loader = type === 'brand' ? api.brand.getById : api.tenant.getById;
    loader(id)
      .then((res) => {
        if (res.code === 200 && res.data) {
          this.setData({ detail: res.data });
          return;
        }
        wx.showToast({ title: res.message || '加载失败', icon: 'none' });
      })
      .catch((err) => {
        console.error('详情加载失败', err);
        wx.showToast({ title: '网络错误', icon: 'none' });
      })
      .finally(() => {
        this.setData({ isLoading: false });
      });
  },

  onCallTap() {
    const { detail } = this.data;
    const phone = detail && detail.contactPhone;
    if (!phone) {
      wx.showToast({ title: '暂无联系电话', icon: 'none' });
      return;
    }
    wx.makePhoneCall({
      phoneNumber: String(phone)
    });
  },

  onChatTap() {
    const { detail } = this.data;
    const userId = getUserIdFromStorage();
    if (!userId) {
      wx.showToast({ title: '请先登录', icon: 'none' });
      return;
    }

    const receiverId = Number((detail && (detail.userId || detail.ownerUserId || detail.id)) || 0);
    if (!receiverId) {
      wx.showToast({ title: '无法发起会话', icon: 'none' });
      return;
    }
    wx.navigateTo({
      url: `/pages/chat/chat?id=${receiverId}&name=${encodeURIComponent((detail && detail.name) || `用户${receiverId}`)}`
    });
  }
});