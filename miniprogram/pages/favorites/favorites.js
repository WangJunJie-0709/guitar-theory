const api = require('../../utils/api.js');

Page({
  data: { items: [] },
  onShow() {
    this.load();
  },
  load() {
    api
      .listFavorites()
      .then((items) => this.setData({ items }))
      .catch(() => wx.showToast({ title: '加载失败，请确认后端已启动', icon: 'none' }));
  },
  remove(e) {
    const id = e.currentTarget.dataset.id;
    api
      .deleteFavorite(id)
      .then(() => this.load())
      .catch(() => wx.showToast({ title: '删除失败', icon: 'none' }));
  },
});
