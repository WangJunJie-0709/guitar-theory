const api = require('../../utils/api.js');
const T = require('../../utils/theory.js');

const ROOTS = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

Page({
  data: {
    instrument: null,
    chords: [],
    roots: ROOTS,
    rootIndex: 0,
    chordIndex: 0,
    activePcs: [],
    rootPc: 0,
    noteNames: [],
  },
  onLoad() {
    Promise.all([api.getInstrument('guitar-standard'), api.getChords()])
      .then(([inst, chords]) => {
        this.setData({ instrument: inst, chords }, this.recompute);
      })
      .catch(() => wx.showToast({ title: '加载失败，请确认后端已启动', icon: 'none' }));
  },
  onRootChange(e) {
    this.setData({ rootIndex: +e.detail.value }, this.recompute);
  },
  onChordChange(e) {
    this.setData({ chordIndex: +e.detail.value }, this.recompute);
  },
  recompute() {
    const root = this.data.roots[this.data.rootIndex];
    const chord = this.data.chords[this.data.chordIndex];
    if (!chord) return;
    const pcs = T.scalePitchClasses(root, chord.intervals);
    const noteNames = pcs.map((pc) => T.NOTE_NAMES[pc]);
    this.setData({ activePcs: pcs, rootPc: T.pitchClass(root), noteNames });
  },
  favorite() {
    const root = this.data.roots[this.data.rootIndex];
    const chord = this.data.chords[this.data.chordIndex];
    api
      .addFavorite('chord', { root, chord: chord.id, name: root + chord.symbol })
      .then(() => wx.showToast({ title: '已收藏' }))
      .catch(() => wx.showToast({ title: '收藏失败', icon: 'none' }));
  },
});
