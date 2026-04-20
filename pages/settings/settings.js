import api from '../../utils/api';
import envConfig from '../../config/env';

const getUserInfoFromStorage = () => {
  let userInfo = wx.getStorageSync('userInfo');
  if (!userInfo) return null;
  if (typeof userInfo === 'string') {
    try {
      userInfo = JSON.parse(userInfo);
    } catch (e) {
      return null;
    }
  }
  return userInfo;
};

const getUserId = (userInfo) => {
  if (!userInfo) return null;
  return userInfo.userId || userInfo.id || (userInfo.data && (userInfo.data.userId || userInfo.data.id)) || null;
};

Page({
  data: {
    userId: null,
    formData: {
      avatar: '',
      nickname: '',
      phone: '',
      company: '',
      position: '',
      email: '',
      userType: 0
    },
    userTypeOptions: ['租户', '品牌方', '管理员'],
    isSaving: false
  },

  onLoad() {
    this.initUserInfo();
  },

  initUserInfo() {
    const userInfo = getUserInfoFromStorage();
    const userId = getUserId(userInfo);
    if (!userId) {
      wx.showToast({ title: '请先登录', icon: 'none' });
      setTimeout(() => {
        wx.navigateTo({ url: '/pages/auth/auth' });
      }, 1200);
      return;
    }

    this.setData({ userId });
    this.fillForm(userInfo);
    this.fetchLatestUserInfo(userId);
  },

  fillForm(userInfo) {
    if (!userInfo) return;
    this.setData({
      formData: {
        avatar: userInfo.avatar || '',
        nickname: userInfo.nickname || '',
        phone: userInfo.phone || '',
        company: userInfo.company || '',
        position: userInfo.position || '',
        email: userInfo.email || '',
        userType: Number(userInfo.userType || 0)
      }
    });
  },

  fetchLatestUserInfo(userId) {
    api.user.getUserInfo(userId)
      .then((res) => {
        if (res.code === 200 && res.data) {
          this.fillForm(res.data);
          wx.setStorageSync('userInfo', res.data);
        }
      })
      .catch((err) => {
        console.error('获取用户信息失败', err);
      });
  },

  onInputChange(e) {
    const field = e.currentTarget.dataset.field;
    this.setData({
      [`formData.${field}`]: e.detail.value
    });
  },

  onUserTypeChange(e) {
    this.setData({
      'formData.userType': Number(e.detail.value)
    });
  },

  uploadAvatar() {
    wx.chooseImage({
      count: 1,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (chooseRes) => {
        const filePath = chooseRes.tempFilePaths && chooseRes.tempFilePaths[0];
        if (!filePath) return;
        this.doUploadAvatar(filePath);
      }
    });
  },

  doUploadAvatar(filePath) {
    const token = wx.getStorageSync('token');
    wx.showLoading({ title: '上传中...' });
    wx.uploadFile({
      url: `${envConfig.baseUrl}/file/upload/image`,
      filePath,
      name: 'file',
      header: token ? { Authorization: `Bearer ${token}` } : {},
      success: (uploadRes) => {
        try {
          const parsed = JSON.parse(uploadRes.data || '{}');
          if (parsed.code === 200 && parsed.data) {
            this.setData({
              'formData.avatar': parsed.data
            });
            wx.showToast({ title: '上传成功', icon: 'success' });
            return;
          }
          wx.showToast({ title: parsed.message || '上传失败', icon: 'none' });
        } catch (e) {
          wx.showToast({ title: '上传返回异常', icon: 'none' });
        }
      },
      fail: (err) => {
        console.error('头像上传失败', err);
        wx.showToast({ title: '上传失败', icon: 'none' });
      },
      complete: () => {
        wx.hideLoading();
      }
    });
  },

  submitForm() {
    const { userId, formData, isSaving } = this.data;
    if (!userId || isSaving) return;
    if (!formData.nickname.trim()) {
      wx.showToast({ title: '请输入昵称', icon: 'none' });
      return;
    }

    this.setData({ isSaving: true });
    wx.showLoading({ title: '保存中...' });
    api.user.updateUserInfo(userId, {
      avatar: formData.avatar,
      nickname: formData.nickname.trim(),
      phone: formData.phone.trim(),
      company: formData.company.trim(),
      position: formData.position.trim(),
      email: formData.email.trim(),
      userType: Number(formData.userType)
    })
      .then((res) => {
        if (res.code === 200) {
          const mergedUserInfo = {
            ...getUserInfoFromStorage(),
            ...(res.data || {}),
            ...formData,
            userId
          };
          wx.setStorageSync('userInfo', mergedUserInfo);
          wx.showToast({ title: '保存成功', icon: 'success' });
        } else {
          wx.showToast({ title: res.message || '保存失败', icon: 'none' });
        }
      })
      .catch((err) => {
        console.error('更新用户信息失败', err);
        wx.showToast({ title: '网络错误', icon: 'none' });
      })
      .finally(() => {
        wx.hideLoading();
        this.setData({ isSaving: false });
      });
  }
});