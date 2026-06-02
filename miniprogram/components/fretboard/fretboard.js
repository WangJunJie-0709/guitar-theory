const T = require('../../utils/theory.js');

Component({
  properties: {
    instrument: { type: Object, value: null },
    // 要高亮的音级数组（pc 0..11），空数组表示不高亮
    activePcs: { type: Array, value: [] },
    rootPc: { type: Number, value: -1 },
    // 是否在格点显示音名
    showNames: { type: Boolean, value: true },
    maxFret: { type: Number, value: 12 },
  },
  data: { grid: [], frets: [] },
  observers: {
    'instrument, activePcs, rootPc, maxFret': function (inst) {
      if (!inst || !inst.tuning) return;
      const limited = { tuning: inst.tuning, fret_count: this.data.maxFret };
      const grid = T.highlightPositions(limited, this.data.activePcs, this.data.rootPc);
      const frets = [];
      for (let f = 0; f <= this.data.maxFret; f++) frets.push(f);
      this.setData({ grid, frets });
    },
  },
  methods: {
    onTapCell(e) {
      const { s, f } = e.currentTarget.dataset;
      const cell = this.data.grid[s][f];
      this.triggerEvent('cellTap', { string: s, fret: f, cell });
    },
  },
});
