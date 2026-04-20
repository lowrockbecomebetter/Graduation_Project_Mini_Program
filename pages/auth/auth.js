import api from '../../utils/api';

Page({
  data: {
    phone: '',
    code: '',
    countdown: 0,
    canSendCode: true
  },

  onLoad() {},

  onPhoneInput(e) {
    this.setData({ phone: e.detail.value });
  },

  onCodeInput(e) {
    this.setData({ code: e.detail.value });
  },

  sendCode() {
    if (!this.data.phone || this.data.phone.length !== 11) {
      wx.showToast({ title: '请输入手机号', icon: 'none' });
      return;
    }
    
    if (!this.data.canSendCode) return;
    
    let countdown = 60;
    this.setData({ countdown, canSendCode: false });
    
    const timer = setInterval(() => {
      countdown--;
      this.setData({ countdown });
      if (countdown <= 0) {
        clearInterval(timer);
        this.setData({ canSendCode: true, countdown: 0 });
      }
    }, 1000);
  },

  login() {
    if (!this.data.phone || !this.data.code) {
      wx.showToast({ title: '请填写完整信息', icon: 'none' });
      return;
    }
    wx.showLoading({ title: '登录中...' });
    
    api.user.login({ phone: this.data.phone, code: this.data.code })
      .then(res => {
        wx.hideLoading();
        if (res.code === 200) {
          // 保存token和用户信息
          const userData = res.data;
          wx.setStorageSync('token', userData.token);
          wx.setStorageSync('userInfo', userData);
          
          console.log('登录成功，保存的用户信息:', userData);
          
          // 跳转到首页
          wx.switchTab({ url: '/pages/mine/mine' });
        } else {
          wx.showToast({ title: res.message || '登录失败', icon: 'none' });
        }
      })
      .catch(err => {
        wx.hideLoading();
        wx.showToast({ title: '网络错误', icon: 'none' });
        console.error(err);
      });
  }
});