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
    chatList: [],
    inputValue: '',
    scrollIntoView: '',
    userId: null,
    peerId: null,
    peerName: '聊天',
    isSending: false
  },

  onLoad(options) {
    const userId = getUserIdFromStorage();
    const peerId = Number(options.id || 0);
    const peerName = options.name ? decodeURIComponent(options.name) : `用户${peerId || ''}`;
    this.setData({ userId, peerId, peerName });
    wx.setNavigationBarTitle({ title: peerName || '聊天' });

    if (!userId || !peerId) {
      wx.showToast({ title: '会话参数异常', icon: 'none' });
      return;
    }
    this.loadConversation();
  },

  onShow() {
    if (this.data.userId && this.data.peerId) {
      this.loadConversation();
    }
  },

  loadConversation() {
    const { userId, peerId } = this.data;
    api.message.getConversation(userId, peerId)
      .then((res) => {
        if (res.code !== 200 || !Array.isArray(res.data)) {
          wx.showToast({ title: res.message || '会话加载失败', icon: 'none' });
          return;
        }

        const chatList = res.data.map((msg) => {
          const senderId = msg.senderId;
          return {
            id: msg.id || `${senderId}-${msg.createTime || Date.now()}`,
            type: Number(senderId) === Number(userId) ? 'self' : 'other',
            content: msg.content || '',
            time: formatTime(msg.createTime || msg.sendTime || msg.time)
          };
        });
        const last = chatList[chatList.length - 1];
        this.setData({
          chatList,
          scrollIntoView: last ? `msg-${last.id}` : ''
        });
        api.message.markAllAsRead(userId).catch(() => {});
      })
      .catch((err) => {
        console.error('获取会话失败', err);
        wx.showToast({ title: '会话加载失败', icon: 'none' });
      });
  },

  onInput(e) {
    this.setData({ inputValue: e.detail.value });
  },

  sendMessage() {
    const content = (this.data.inputValue || '').trim();
    const { userId, peerId, isSending } = this.data;
    if (!content || !userId || !peerId || isSending) return;

    this.setData({ isSending: true });
    api.message.send({
      senderId: userId,
      receiverId: peerId,
      content,
      type: 1,
      status: 0
    })
      .then((res) => {
        if (res.code !== 200) {
          wx.showToast({ title: res.message || '发送失败', icon: 'none' });
          return;
        }
        const newMsg = {
          id: Date.now(),
          type: 'self',
          content,
          time: formatTime(new Date())
        };
        this.setData({
          chatList: [...this.data.chatList, newMsg],
          inputValue: '',
          scrollIntoView: `msg-${newMsg.id}`
        });
      })
      .catch((err) => {
        console.error('发送消息失败', err);
        wx.showToast({ title: '发送失败', icon: 'none' });
      })
      .finally(() => {
        this.setData({ isSending: false });
      });
  },

  onBack() {
    wx.navigateBack();
  }
});