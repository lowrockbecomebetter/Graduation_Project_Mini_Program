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

const formatTime = (rawTime) => {
  if (!rawTime) return '';
  const date = new Date(rawTime);
  if (Number.isNaN(date.getTime())) return String(rawTime);
  const h = `${date.getHours()}`.padStart(2, '0');
  const m = `${date.getMinutes()}`.padStart(2, '0');
  return `${h}:${m}`;
};

Page({
  data: {
    currentTab: 'chat',
    tabs: [
      { id: 'chat', name: '对话', icon: '💬' },
      { id: 'notice', name: '通知', icon: '🔔' }
    ],
    chatList: [],
    noticeList: [
      {
        id: 1,
        type: 'system',
        title: '系统通知',
        content: '消息功能已接入后端，会话数据以服务端返回为准',
        time: '',
        read: false
      }
    ],
    userId: null
  },

  onLoad() {
    const userId = getUserIdFromStorage();
    this.setData({ userId });
  },

  onShow() {
    this.refreshMessageData();
  },

  refreshMessageData() {
    const userId = this.data.userId || getUserIdFromStorage();
    if (!userId) {
      this.setData({ chatList: [] });
      return;
    }
    this.setData({ userId });
    this.loadConversations(userId);
  },

  loadConversations(userId) {
    wx.showLoading({ title: '加载中...' });
    Promise.all([
      api.message.getByReceiver(userId).catch(() => ({ code: 500, data: [] })),
      api.message.getUnread(userId).catch(() => ({ code: 500, data: [] }))
    ])
      .then(([allRes, unreadRes]) => {
        const allMessages = allRes && allRes.code === 200 && Array.isArray(allRes.data) ? allRes.data : [];
        const unreadMessages = unreadRes && unreadRes.code === 200 && Array.isArray(unreadRes.data) ? unreadRes.data : [];
        const unreadMap = unreadMessages.reduce((acc, item) => {
          const senderId = item.senderId;
          if (!senderId) return acc;
          acc[senderId] = (acc[senderId] || 0) + 1;
          return acc;
        }, {});

        const latestBySender = {};
        allMessages.forEach((msg) => {
          const senderId = msg.senderId;
          if (!senderId) return;
          const current = latestBySender[senderId];
          const currentTime = new Date(current && (current.createTime || current.sendTime || current.time) || 0).getTime();
          const msgTime = new Date(msg.createTime || msg.sendTime || msg.time || 0).getTime();
          if (!current || msgTime >= currentTime) {
            latestBySender[senderId] = msg;
          }
        });

        const chatList = Object.keys(latestBySender).map((senderIdKey) => {
          const senderId = Number(senderIdKey);
          const item = latestBySender[senderId];
          const peerName = item.senderName || item.nickname || `用户${senderId}`;
          return {
            id: senderId,
            peerId: senderId,
            type: 'brand',
            name: peerName,
            avatar: item.senderAvatar || '',
            lastMsg: item.content || '',
            time: formatTime(item.createTime || item.sendTime || item.time),
            unread: unreadMap[senderId] || 0,
            online: false
          };
        });

        chatList.sort((a, b) => (b.time || '').localeCompare(a.time || ''));
        this.setData({ chatList });
      })
      .catch((err) => {
        console.error('加载消息列表失败', err);
        wx.showToast({ title: '加载消息失败', icon: 'none' });
      })
      .finally(() => {
        wx.hideLoading();
      });
  },

  onTabChange(e) {
    const { id } = e.currentTarget.dataset;
    this.setData({ currentTab: id });
  },

  onChatTap(e) {
    const { peerId, name } = e.currentTarget.dataset;
    if (!this.data.userId) {
      wx.showToast({ title: '请先登录', icon: 'none' });
      return;
    }
    wx.navigateTo({
      url: `/pages/chat/chat?id=${peerId}&name=${encodeURIComponent(name || '')}`
    });
  },

  onNoticeTap(e) {
    const { id } = e.currentTarget.dataset;
    wx.showToast({ title: '查看详情', icon: 'none' });
  },

  onCallTap(e) {
    wx.makePhoneCall({
      phoneNumber: '400-888-8888'
    });
  }
});