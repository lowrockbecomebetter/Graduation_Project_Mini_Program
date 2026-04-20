import api from '../../utils/api';

Page({
  data: {
    banners: [
      { id: 1, image: '', title: '品牌招商季', desc: '0成本入驻' },
      { id: 2, image: '', title: '旺铺出租', desc: '限时优惠' },
      { id: 3, image: '', title: '选址服务', desc: '免费咨询' }
    ],
    categories: [
      { id: 1, name: '餐饮', icon: '🍜' },
      { id: 2, name: '零售', icon: '🛍️' },
      { id: 3, name: '教育', icon: '📚' },
      { id: 4, name: '美容', icon: '💅' },
      { id: 5, name: '健身', icon: '🏋️' },
      { id: 6, name: '更多', icon: '📦' }
    ],
    hotBrands: [],
    hotShops: [],
    newsList: [
      { id: 1, title: '热烈祝贺XX品牌成功签约', time: '2小时前' },
      { id: 2, title: '新政策：租金减免通知', time: '昨天' },
      { id: 3, title: '本周新增优质商铺50+', time: '3天前' }
    ]
  },

  onLoad() {
    this.loadData();
  },

  loadData() {
    wx.showLoading({ title: '加载中...' });
    
    // 获取热门品牌
    api.brand.getAll(1)
      .then(res => {
        if (res.code === 200) {
          this.setData({ hotBrands: res.data.slice(0, 3) });
        }
      })
      .catch(err => {
        console.error('获取品牌失败', err);
      });
    
    // 获取热门租户
    api.tenant.getAll(1)
      .then(res => {
        if (res.code === 200) {
          this.setData({ hotShops: res.data.slice(0, 2) });
        }
      })
      .catch(err => {
        console.error('获取租户失败', err);
      })
      .finally(() => {
        wx.hideLoading();
      });
  },

  onSearchTap() {
    wx.switchTab({ url: '/pages/brand/brand' });
  },

  onCategoryTap(e) {
    const { id } = e.currentTarget.dataset;
    const categoryId = parseInt(id);
    
    if (categoryId === 6) {
      // 点击"更多"，跳转到品牌页面不指定分类
      wx.switchTab({ url: '/pages/brand/brand' });
      return;
    }
    
    // 跳转到品牌页面，并传递分类参数
    wx.switchTab({
      url: '/pages/brand/brand',
      success: () => {
        // 使用事件总线或全局数据传递分类信息
        getApp().globalData.selectedCategory = categoryId;
      }
    });
  },

  onBannerTap(e) {
    const { id } = e.currentTarget.dataset;
    wx.switchTab({ url: '/pages/brand/brand' });
  },

  onBrandTap(e) {
    const app = getApp();
    app.globalData.selectedType = 'brand';
    wx.switchTab({ url: '/pages/brand/brand' });
  },

  onShopTap(e) {
    const app = getApp();
    app.globalData.selectedType = 'tenant';
    wx.switchTab({ url: '/pages/brand/brand' });
  },

  onNewsTap(e) {
    wx.showToast({ title: '查看详情', icon: 'none' });
  }
});