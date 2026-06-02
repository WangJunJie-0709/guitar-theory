const api = require('../../utils/api.js');

Page({
  data: { instrument: null, showNames: true },
  onLoad() {
    api
      .getInstrument('guitar-standard')
      .then((inst) => this.setData({ instrument: inst }))
      .catch(() => wx.showToast({ title: '加载失败，请确认后端已启动', icon: 'none' }));
  },
  toggleNames() {
    this.setData({ showNames: !this.data.showNames });
  },
});
