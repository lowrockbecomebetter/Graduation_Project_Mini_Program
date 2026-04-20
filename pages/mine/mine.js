import api from '../../utils/api';

Page({
  data: {
    userInfo: null,
    hasUserInfo: false,
    isLoading: false,
    menuItems: [
      { id: 'appointment', icon: '📅', title: '我的预约', path: '/pages/appointment/appointment' },
      { id: 'collection', icon: '⭐', title: '我的收藏', path: '/pages/collection/collection' },
      { id: 'history', icon: '🕘', title: '浏览历史', path: '' },
      { id: 'house', icon: '🏠', title: '我的房源', path: '/pages/house/house' },
      { id: 'auth', icon: '✅', title: '业主入驻', path: '' }
    ],
    settingItems: [
      { id: 'settings', icon: '⚙️', title: '设置', path: '/pages/settings/settings' },
      { id: 'help', icon: '❓', title: '帮助与反馈', path: '' },
      { id: 'about', icon: 'ℹ️', title: '关于我们', path: '' }
    ]
  },

  onLoad() {
    this.checkLoginStatus();
  },

  onShow() {
    // 每次显示页面时检查登录状态
    this.checkLoginStatus();
  },

  checkLoginStatus() {
    const token = wx.getStorageSync('token');
    const userInfo = wx.getStorageSync('userInfo');
    
    if (token && userInfo) {
      this.setData({
        userInfo: userInfo,
        hasUserInfo: true
      });
      // 从后端获取最新用户信息
      this.fetchUserInfo(userInfo.userId);
    } else {
      this.setData({
        userInfo: null,
        hasUserInfo: false
      });
    }
  },

  // 从后端获取用户信息
  fetchUserInfo(userId) {
    if (!userId) return;
    
    api.user.getUserInfo(userId)
      .then(res => {
        if (res.code === 200) {
          this.setData({
            userInfo: res.data,
            hasUserInfo: true
          });
          // 更新本地存储
          wx.setStorageSync('userInfo', res.data);
        }
      })
      .catch(err => {
        console.error('获取用户信息失败', err);
      });
  },

  getUserProfile() {
    if (this.data.hasUserInfo) return;
    
    wx.getUserProfile({
      desc: '用于完善用户资料',
      success: (res) => {
        const userInfo = res.userInfo;
        wx.setStorageSync('userInfo', userInfo);
        this.setData({
          userInfo: userInfo,
          hasUserInfo: true
        });
      },
      fail: () => {}
    });
  },

  onGetUserInfo(e) {
    if (e.detail.userInfo) {
      wx.setStorageSync('userInfo', e.detail.userInfo);
      this.setData({
        userInfo: e.detail.userInfo,
        hasUserInfo: true
      });
    }
  },

  goToPage(e) {
    const { path } = e.currentTarget.dataset;
    if (!path) {
      wx.showToast({
        title: '功能开发中',
        icon: 'none'
      });
      return;
    }
    wx.navigateTo({ url: path });
  },

  goToLogin() {
    // 跳转到登录页面
    wx.navigateTo({
      url: '/pages/auth/auth'
    });
  },

  // 退出登录
  logout() {
    wx.showModal({
      title: '提示',
      content: '确定要退出登录吗？',
      success: (res) => {
        if (res.confirm) {
          // 清除本地存储
          wx.removeStorageSync('token');
          wx.removeStorageSync('userInfo');
          
          this.setData({
            userInfo: null,
            hasUserInfo: false
          });
          
          wx.showToast({
            title: '已退出登录',
            icon: 'success'
          });
        }
      }
    });
  }
});
