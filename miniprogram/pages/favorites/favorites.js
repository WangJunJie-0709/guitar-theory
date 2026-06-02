const api = require('../../utils/api.js');

Page({
  data: { items: [] },
  onShow() {
    this.load();
  },
  load() {
    api.listFavorites().then((items) => this.setData({ items }));
  },
  remove(e) {
    const id = e.currentTarget.dataset.id;
    api.deleteFavorite(id).then(() => this.load());
  },
});
