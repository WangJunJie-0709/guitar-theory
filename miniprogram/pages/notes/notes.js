const api = require('../../utils/api.js');

Page({
  data: { instrument: null, showNames: true },
  onLoad() {
    api.getInstrument('guitar-standard').then((inst) => this.setData({ instrument: inst }));
  },
  toggleNames() {
    this.setData({ showNames: !this.data.showNames });
  },
});
