const test = require('node:test');
const assert = require('node:assert');
const T = require('./theory.js');

test('pitchClass 解析音名', () => {
  assert.strictEqual(T.pitchClass('C'), 0);
  assert.strictEqual(T.pitchClass('E4'), 4);
  assert.strictEqual(T.pitchClass('A#3'), 10);
  assert.strictEqual(T.pitchClass('Bb3'), 10); // 等音
});

test('midiOf 计算 MIDI 号', () => {
  assert.strictEqual(T.midiOf('C4'), 60);
  assert.strictEqual(T.midiOf('E2'), 40);
});

test('noteAtFret 推算品上的音', () => {
  assert.strictEqual(T.noteAtFret('E2', 0), 'E2');
  assert.strictEqual(T.noteAtFret('E2', 5), 'A2');
  assert.strictEqual(T.noteAtFret('E2', 12), 'E3');
});

test('scalePitchClasses 计算音阶音级集合', () => {
  assert.deepStrictEqual(
    T.scalePitchClasses('C', [0, 2, 4, 5, 7, 9, 11]),
    [0, 2, 4, 5, 7, 9, 11]
  );
  assert.deepStrictEqual(
    T.scalePitchClasses('A', [0, 3, 5, 7, 10]),
    [9, 0, 2, 4, 7]
  );
});

test('buildFretboard 返回每弦每品的音', () => {
  const inst = { tuning: ['E4', 'B3', 'G3', 'D3', 'A2', 'E2'], fret_count: 12 };
  const fb = T.buildFretboard(inst);
  assert.strictEqual(fb.length, 6);
  assert.strictEqual(fb[5][0].note, 'E2'); // 6弦空弦
  assert.strictEqual(fb[5][0].pc, 4);
  assert.strictEqual(fb[5].length, 13); // 0..12
});

test('highlightPositions 标记命中音级与根音', () => {
  const inst = { tuning: ['E4', 'B3', 'G3', 'D3', 'A2', 'E2'], fret_count: 12 };
  const pcs = T.scalePitchClasses('E', [0, 3, 5, 7, 10]); // E 小调五声
  const fb = T.highlightPositions(inst, pcs, T.pitchClass('E'));
  const open6 = fb[5][0];
  assert.strictEqual(open6.active, true);
  assert.strictEqual(open6.isRoot, true);
});
