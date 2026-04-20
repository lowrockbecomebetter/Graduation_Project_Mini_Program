import api from '../../utils/api';
import { getProvinces, getCitiesByProvince } from '../../utils/locationData';

Page({
  data: {
    currentStep: 1,
    currentType: 'brand',
    types: [
      { id: 'brand', name: '我是品牌方', desc: '发布选址需求', icon: '🏪' },
      { id: 'tenant', name: '我是业主/租户', desc: '发布商铺出租', icon: '🔑' }
    ],
    categories: [
      { id: 1, name: '餐饮' },
      { id: 2, name: '零售' },
      { id: 3, name: '教育' },
      { id: 4, name: '美容' },
      { id: 5, name: '健身' },
      { id: 6, name: '其他' }
    ],
    provinces: [],
    cities: [],
    selectedProvince: null,
    selectedCity: null,
    showLocationPicker: false,
    formData: {
      type: 'brand',
      name: '',
      category: '',
      desc: '',
      areaMin: '',
      areaMax: '',
      budgetMin: '',
      budgetMax: '',
      price: '',
      location: '',
      contact: '',
      phone: '',
      tags: []
    },
    tagOptions: ['地铁口', '餐饮旺铺', '免转让费', '精装修', '商场内', '写字楼', '可分割', '产权清晰'],
    selectedTags: [],
    isSubmitting: false
  },

  onLoad: function(options) {
    if (options.type) {
      this.setData({ 
        currentType: options.type,
        'formData.type': options.type
      });
    }
    this.checkLoginStatus();
  },

  onShow: function() {
    this.checkLoginStatus();
  },

  checkLoginStatus: function() {
    let userInfo = wx.getStorageSync('userInfo');
    
    if (typeof userInfo === 'string') {
      try {
        userInfo = JSON.parse(userInfo);
      } catch (e) {
        userInfo = null;
      }
    }
    
    const userId = userInfo && (userInfo.userId || userInfo.id || (userInfo.data && (userInfo.data.userId || userInfo.data.id)));
    
    console.log('发布页面检查登录状态:', { userInfo, userId });
    
    if (!userId) {
      console.log('用户未登录，准备跳转登录页面');
      wx.showToast({ 
        title: '请先登录', 
        icon: 'none',
        duration: 2000
      });
      setTimeout(() => {
        wx.redirectTo({ url: '/pages/auth/auth' });
      }, 2000);
    }
  },

  onTypeSelect: function(e) {
    const type = e.currentTarget.dataset.type;
    
    this.setData({ 
      currentType: type,
      formData: {
        type: type,
        name: '',
        category: '',
        desc: '',
        areaMin: '',
        areaMax: '',
        budgetMin: '',
        budgetMax: '',
        price: '',
        location: '',
        contact: '',
        phone: '',
        tags: []
      },
      selectedTags: []
    });
  },

  onCategorySelect: function(e) {
    const id = e.currentTarget.dataset.id;
    this.setData({ 'formData.category': id });
  },

  onInputChange: function(e) {
    const field = e.currentTarget.dataset.field;
    this.setData({ ['formData.' + field]: e.detail.value });
  },

  onTagToggle: function(e) {
    const tag = e.currentTarget.dataset.tag;
    const selectedTags = this.data.selectedTags;
    const index = selectedTags.indexOf(tag);
    
    if (index > -1) {
      selectedTags.splice(index, 1);
    } else {
      if (selectedTags.length >= 5) {
        wx.showToast({ title: '最多选择5个标签', icon: 'none' });
        return;
      }
      selectedTags.push(tag);
    }
    
    this.setData({ 
      selectedTags: selectedTags,
      'formData.tags': selectedTags
    });
  },

  showLocationPicker: function() {
    const provinces = getProvinces();
    this.setData({
      provinces: provinces,
      showLocationPicker: true
    });
  },

  closeLocationPicker: function() {
    this.setData({ showLocationPicker: false });
  },

  onProvinceSelect: function(e) {
    const id = e.currentTarget.dataset.id;
    const province = this.data.provinces.find(function(p) { return p.id === id; });
    const cities = getCitiesByProvince(id);
    
    this.setData({
      selectedProvince: province,
      cities: cities,
      selectedCity: null
    });
  },

  onCitySelect: function(e) {
    const city = e.currentTarget.dataset.city;
    const location = this.data.selectedProvince.name + ' ' + city;
    
    this.setData({
      selectedCity: city,
      'formData.location': location,
      showLocationPicker: false
    });
  },

  clearLocation: function() {
    this.setData({
      selectedProvince: null,
      selectedCity: null,
      cities: [],
      'formData.location': ''
    });
  },

  nextStep: function() {
    const formData = this.data.formData;
    const currentType = this.data.currentType;
    
    console.log('formData:', formData);
    
    if (currentType === 'brand') {
      if (!formData.name || formData.name.trim() === '') {
        wx.showToast({ title: '请填写名称', icon: 'none' });
        return;
      }
      if (!formData.category || formData.category === '') {
        wx.showToast({ title: '请选择分类', icon: 'none' });
        return;
      }
      if (!formData.desc || formData.desc.trim() === '') {
        wx.showToast({ title: '请填写描述', icon: 'none' });
        return;
      }
      if (!formData.areaMin || formData.areaMin === '') {
        wx.showToast({ title: '请填写最小面积', icon: 'none' });
        return;
      }
      if (!formData.budgetMin || formData.budgetMin === '') {
        wx.showToast({ title: '请填写预算', icon: 'none' });
        return;
      }
    } else {
      if (!formData.name || formData.name.trim() === '') {
        wx.showToast({ title: '请填写名称', icon: 'none' });
        return;
      }
      if (!formData.category || formData.category === '') {
        wx.showToast({ title: '请选择分类', icon: 'none' });
        return;
      }
      if (!formData.desc || formData.desc.trim() === '') {
        wx.showToast({ title: '请填写描述', icon: 'none' });
        return;
      }
      if (!formData.areaMin || formData.areaMin === '') {
        wx.showToast({ title: '请填写面积', icon: 'none' });
        return;
      }
      if (!formData.price || formData.price === '') {
        wx.showToast({ title: '请填写租金', icon: 'none' });
        return;
      }
      if (!formData.location || formData.location === '') {
        wx.showToast({ title: '请选择地理位置', icon: 'none' });
        return;
      }
    }
    
    this.setData({ currentStep: 2 });
  },

  prevStep: function() {
    this.setData({ currentStep: 1 });
  },

  resetForm: function() {
    this.setData({
      currentStep: 1,
      formData: {
        type: this.data.currentType,
        name: '',
        category: '',
        desc: '',
        areaMin: '',
        areaMax: '',
        budgetMin: '',
        budgetMax: '',
        price: '',
        location: '',
        contact: '',
        phone: '',
        tags: []
      },
      selectedTags: [],
      selectedProvince: null,
      selectedCity: null,
      cities: []
    });
  },

  submitForm: function() {
    const formData = this.data.formData;
    const currentType = this.data.currentType;
    
    if (!formData.contact || formData.contact.trim() === '') {
      wx.showToast({ title: '请填写联系人', icon: 'none' });
      return;
    }
    if (!formData.phone || formData.phone === '') {
      wx.showToast({ title: '请填写手机号', icon: 'none' });
      return;
    }
    
    let userInfo = wx.getStorageSync('userInfo');
    console.log('userInfo from storage (raw):', userInfo);
    console.log('userInfo type:', typeof userInfo);
    
    if (typeof userInfo === 'string') {
      try {
        userInfo = JSON.parse(userInfo);
        console.log('userInfo parsed:', userInfo);
      } catch (e) {
        console.error('解析userInfo失败:', e);
        userInfo = null;
      }
    }
    
    let userId = null;
    if (userInfo && typeof userInfo === 'object') {
      userId = userInfo.userId || userInfo.id || (userInfo.data && (userInfo.data.userId || userInfo.data.id));
    }
    
    console.log('提取的userId:', userId);
    
    if (!userId) {
      wx.showToast({ title: '请先登录', icon: 'none' });
      setTimeout(() => {
        wx.navigateTo({ url: '/pages/auth/auth' });
      }, 1500);
      return;
    }
    
    this.setData({ isSubmitting: true });
    wx.showLoading({ title: '提交中...' });
    
    const publishData = {
      userId: userId,
      type: currentType === 'brand' ? 1 : 2,
      title: formData.name,
      content: this.buildContent(formData),
      images: '',
      contactPerson: formData.contact,
      contactPhone: formData.phone,
      status: 0
    };
    
    const self = this;
    api.publish.create(publishData)
      .then(function(res) {
        wx.hideLoading();
        self.setData({ isSubmitting: false });
        
        if (res.code === 200) {
          wx.showModal({
            title: '发布成功',
            content: '您的信息已发布成功，等待审核',
            showCancel: false,
            confirmText: '知道了',
            success: function() {
              self.resetForm();
              self.setData({ currentStep: 1 });
            }
          });
        } else {
          wx.showToast({ title: res.message || '发布失败', icon: 'none' });
        }
      })
      .catch(function(err) {
        wx.hideLoading();
        self.setData({ isSubmitting: false });
        wx.showToast({ title: '网络错误，请重试', icon: 'none' });
        console.error('发布失败:', err);
      });
  },
  
  buildContent: function(formData) {
    const currentType = this.data.currentType;
    let content = formData.desc + '\n\n';
    
    if (currentType === 'brand') {
      content += '需求面积: ' + formData.areaMin + '-' + (formData.areaMax || '不限') + '平米\n';
      content += '预算范围: ' + formData.budgetMin + '-' + (formData.budgetMax || '不限') + '万元\n';
    } else {
      content += '商铺面积: ' + formData.areaMin + '平米\n';
      content += '租金价格: ' + formData.price + '元/月\n';
      content += '地理位置: ' + formData.location + '\n';
      if (formData.address) {
        content += '详细地址: ' + formData.address + '\n';
      }
    }
    
    if (formData.tags && formData.tags.length > 0) {
      content += '标签: ' + formData.tags.join(', ') + '\n';
    }
    
    return content;
  }
});
