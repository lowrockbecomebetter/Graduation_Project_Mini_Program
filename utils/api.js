import envConfig, { getCurrentEnvName } from '../config/env';

// 基础URL：统一从环境配置读取
const baseUrl = envConfig.baseUrl;

// 请求方法
const request = (options) => {
  const {
    url,
    method = 'GET',
    data = {},
    header = {}
  } = options;

  // 获取token
  const token = wx.getStorageSync('token');
  if (token) {
    header['Authorization'] = `Bearer ${token}`;
  }

  // 打印请求信息用于调试
  console.log('API Env:', getCurrentEnvName());
  console.log('Request URL:', `${baseUrl}${url}`);
  console.log('Request Method:', method);
  console.log('Request Data:', data);

  return new Promise((resolve, reject) => {
    wx.request({
      url: `${baseUrl}${url}`,
      method,
      data,
      header: {
        'Content-Type': 'application/json',
        ...header
      },
      success(res) {
        console.log('Response:', res);
        if (res.statusCode === 200) {
          resolve(res.data);
        } else {
          reject(res);
        }
      },
      fail(err) {
        console.error('Request Failed:', err);
        reject(err);
      }
    });
  });
};

// GET请求
const get = (url, data = {}) => {
  return request({
    url,
    method: 'GET',
    data
  });
};

// POST请求
const post = (url, data = {}) => {
  return request({
    url,
    method: 'POST',
    data
  });
};

// PUT请求
const put = (url, data = {}) => {
  return request({
    url,
    method: 'PUT',
    data
  });
};

// DELETE请求
const del = (url, data = {}) => {
  return request({
    url,
    method: 'DELETE',
    data
  });
};

// API接口
const apiEndpoints = {
  // 用户相关
  user: {
    login: (data) => post('/user/login', data),
    loginByWechat: (data) => post('/user/wechat/login', data),
    getUserInfo: (userId) => get(`/user/info/${userId}`),
    updateUserInfo: (userId, data) => put(`/user/info/${userId}`, data),
    verifyUser: (userId, data) => post(`/user/verify/${userId}`, data)
  },

  // 品牌相关
  brand: {
    create: (data) => post('/brand', data),
    update: (id, data) => put(`/brand/${id}`, data),
    getById: (id) => get(`/brand/${id}`),
    getAll: (status) => get('/brand', { status }),
    getByIndustry: (industry) => get(`/brand/industry/${industry}`),
    search: (keyword) => get('/brand/search', { keyword }),
    delete: (id) => del(`/brand/${id}`)
  },

  // 租户相关
  tenant: {
    create: (data) => post('/tenant', data),
    update: (id, data) => put(`/tenant/${id}`, data),
    getById: (id) => get(`/tenant/${id}`),
    getAll: (status) => get('/tenant', { status }),
    getByBusinessType: (businessType) => get(`/tenant/business-type/${businessType}`),
    search: (keyword) => get('/tenant/search', { keyword }),
    delete: (id) => del(`/tenant/${id}`)
  },

  // 消息相关
  message: {
    send: (data) => post('/message', data),
    getConversation: (senderId, receiverId) => get('/message/conversation', { senderId, receiverId }),
    getUnread: (receiverId) => get(`/message/unread/${receiverId}`),
    getByReceiver: (receiverId) => get(`/message/receiver/${receiverId}`),
    markAsRead: (messageId) => put(`/message/${messageId}/read`),
    markAllAsRead: (receiverId) => put(`/message/receiver/${receiverId}/read`)
  },

  // 发布相关
  publish: {
    create: (data) => post('/publish', data),
    update: (id, data) => put(`/publish/${id}`, data),
    getById: (id) => get(`/publish/${id}`),
    getByUserId: (userId) => get(`/publish/user/${userId}`),
    getByType: (type) => get(`/publish/type/${type}`),
    getByStatus: (status) => get(`/publish/status/${status}`),
    getByTypeAndStatus: (type, status) => get('/publish/type-status', { type, status }),
    search: (keyword) => get('/publish/search', { keyword }),
    delete: (id) => del(`/publish/${id}`),
    publish: (id) => put(`/publish/${id}/publish`),
    unpublish: (id) => put(`/publish/${id}/unpublish`)
  }
};

export default apiEndpoints;
