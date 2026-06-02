const api = require('../../utils/api.js');
const T = require('../../utils/theory.js');

const ROOTS = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

Page({
  data: {
    instrument: null,
    scales: [],
    roots: ROOTS,
    rootIndex: 0,
    scaleIndex: 0,
    activePcs: [],
    rootPc: 0,
  },
  onLoad() {
    Promise.all([api.getInstrument('guitar-standard'), api.getScales()])
      .then(([inst, scales]) => {
        this.setData({ instrument: inst, scales }, this.recompute);
      })
      .catch(() => wx.showToast({ title: '加载失败，请确认后端已启动', icon: 'none' }));
  },
  onRootChange(e) {
    this.setData({ rootIndex: +e.detail.value }, this.recompute);
  },
  onScaleChange(e) {
    this.setData({ scaleIndex: +e.detail.value }, this.recompute);
  },
  recompute() {
    const root = this.data.roots[this.data.rootIndex];
    const scale = this.data.scales[this.data.scaleIndex];
    if (!scale) return;
    const pcs = T.scalePitchClasses(root, scale.intervals);
    this.setData({ activePcs: pcs, rootPc: T.pitchClass(root) });
  },
  favorite() {
    const root = this.data.roots[this.data.rootIndex];
    const scale = this.data.scales[this.data.scaleIndex];
    api
      .addFavorite('scale', { root, scale: scale.id, name: scale.name })
      .then(() => wx.showToast({ title: '已收藏' }))
      .catch(() => wx.showToast({ title: '收藏失败', icon: 'none' }));
  },
});
