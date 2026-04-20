import api from '../../utils/api';
import { getProvinces, getCitiesByProvince } from '../../utils/locationData';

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
    currentType: 'brand',
    types: [
      { id: 'brand', name: '品牌方', desc: '我在找商铺' },
      { id: 'tenant', name: '租户', desc: '我有商铺出租' }
    ],
    categories: [
      { id: 1, name: '餐饮', icon: '🍜' },
      { id: 2, name: '零售', icon: '🛍️' },
      { id: 3, name: '教育', icon: '📚' },
      { id: 4, name: '美容', icon: '💅' },
      { id: 5, name: '健身', icon: '🏋️' },
      { id: 6, name: '其他', icon: '📦' }
    ],
    provinces: [],
    cities: [],
    brandList: [],
    tenantList: [],
    currentCategory: 0,
    selectedProvince: null,
    selectedCity: null,
    filteredList: [],
    showLocationFilter: false
  },

  onLoad(options) {
    if (options.type) {
      this.setData({ currentType: options.type });
    }
    if (options.category) {
      this.setData({ currentCategory: parseInt(options.category) });
    }
    this.loadData();
  },

  onShow() {
    const app = getApp();
    if (app.globalData.selectedType) {
      this.setData({
        currentType: app.globalData.selectedType,
        currentCategory: 0,
        selectedProvince: null,
        selectedCity: null,
        cities: []
      });
      app.globalData.selectedType = null;
      this.filterList();
    }

    if (app.globalData.selectedCategory) {
      this.setData({ 
        currentType: 'brand',
        currentCategory: app.globalData.selectedCategory 
      });
      app.globalData.selectedCategory = null;
      this.filterList();
    }

    // 兜底：每次展示页面都刷新一次数据，避免无请求日志和空列表问题。
    this.loadData();
  },

  loadData() {
    wx.showLoading({ title: '加载中...' });
    
    api.brand.getAll(1)
      .then(res => {
        if (res.code === 200) {
          this.setData({ brandList: res.data });
          if (this.data.currentType === 'brand') {
            this.filterList();
          }
        }
      })
      .catch(err => {
        console.error('获取品牌失败', err);
      });
    
    api.tenant.getAll(1)
      .then(res => {
        if (res.code === 200) {
          this.setData({ tenantList: res.data });
          if (this.data.currentType === 'tenant') {
            this.filterList();
          }
        }
      })
      .catch(err => {
        console.error('获取租户失败', err);
      })
      .finally(() => {
        wx.hideLoading();
      });
  },

  onTypeChange(e) {
    const { type } = e.currentTarget.dataset;
    this.setData({ 
      currentType: type,
      currentCategory: 0,
      selectedProvince: null,
      selectedCity: null,
      cities: []
    });
    this.filterList();
  },

  onCategoryTap(e) {
    const { id } = e.currentTarget.dataset;
    this.setData({ currentCategory: parseInt(id) });
    this.filterList();
  },

  showLocationFilter() {
    const provinces = getProvinces();
    this.setData({ 
      provinces: provinces,
      showLocationFilter: true 
    });
  },

  closeLocationFilter() {
    this.setData({ showLocationFilter: false });
  },

  onProvinceSelect(e) {
    const { id } = e.currentTarget.dataset;
    const province = this.data.provinces.find(p => p.id === id);
    const cities = getCitiesByProvince(id);
    
    this.setData({
      selectedProvince: province,
      cities: cities,
      selectedCity: null
    });
  },

  onCitySelect(e) {
    const { city } = e.currentTarget.dataset;
    this.setData({
      selectedCity: city,
      showLocationFilter: false
    });
    this.filterList();
  },

  clearLocationFilter() {
    this.setData({
      selectedProvince: null,
      selectedCity: null,
      cities: []
    });
    this.filterList();
  },

  filterList() {
    let list = this.data.currentType === 'brand' ? this.data.brandList : this.data.tenantList;
    
    if (this.data.currentType === 'brand') {
      if (this.data.currentCategory !== 0) {
        const categoryName = this.getCategoryName(this.data.currentCategory);
        list = list.filter(item => item.industry === categoryName);
      }
    } else {
      if (this.data.selectedCity) {
        list = list.filter(item => {
          const location = item.location || '';
          const provinceName = this.data.selectedProvince ? this.data.selectedProvince.name : '';
          return location.includes(provinceName) || 
                 location.includes(this.data.selectedCity);
        });
      }
    }
    
    this.setData({ filteredList: list });
  },

  getCategoryName(id) {
    const category = this.data.categories.find(c => c.id === id);
    return category ? category.name : '';
  },

  onItemTap(e) {
    const { id, type } = e.currentTarget.dataset;
    wx.navigateTo({
      url: `/pages/detail/detail?id=${id}&type=${type}`
    });
  },

  onContactTap(e) {
    const {
      id,
      type,
      phone,
      name,
      receiverId
    } = e.currentTarget.dataset;
    const options = ['查看详情', '电话联系', '发消息'];
    wx.showActionSheet({
      itemList: options,
      success: (res) => {
        const idx = res.tapIndex;
        if (idx === 0) {
          wx.navigateTo({
            url: `/pages/detail/detail?id=${id}&type=${type}`
          });
          return;
        }

        if (idx === 1) {
          if (!phone) {
            wx.showToast({ title: '暂无联系电话', icon: 'none' });
            return;
          }
          wx.makePhoneCall({
            phoneNumber: String(phone)
          });
          return;
        }

        const userId = getUserIdFromStorage();
        if (!userId) {
          wx.showToast({ title: '请先登录', icon: 'none' });
          return;
        }
        const targetId = Number(receiverId || id);
        wx.navigateTo({
          url: `/pages/chat/chat?id=${targetId}&name=${encodeURIComponent(name || `用户${targetId}`)}`
        });
      }
    });
  }
});
