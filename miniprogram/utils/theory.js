// 纯乐理计算工具。C=0, C#=1, ... B=11。与乐器无关。
const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const BASE_PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

// 解析 "A#3" / "Bb3" / "E4" / "C" -> 音级 0..11
function pitchClass(name) {
  const letter = name[0].toUpperCase();
  let pc = BASE_PC[letter];
  let i = 1;
  while (i < name.length && (name[i] === '#' || name[i] === 'b')) {
    pc += name[i] === '#' ? 1 : -1;
    i++;
  }
  return ((pc % 12) + 12) % 12;
}

// 提取八度数（无则默认 4）
function octaveOf(name) {
  const m = name.match(/(-?\d+)$/);
  return m ? parseInt(m[1], 10) : 4;
}

// MIDI 号：C4 = 60
function midiOf(name) {
  return (octaveOf(name) + 1) * 12 + pitchClass(name);
}

// MIDI -> 音名（升号体系）
function noteNameFromMidi(midi) {
  const pc = ((midi % 12) + 12) % 12;
  const octave = Math.floor(midi / 12) - 1;
  return NOTE_NAMES[pc] + octave;
}

// 某空弦音 + 品格数 -> 音名
function noteAtFret(openNote, fret) {
  return noteNameFromMidi(midiOf(openNote) + fret);
}

// 根音名 + 半音公式 -> 音级集合
function scalePitchClasses(root, intervals) {
  const r = pitchClass(root);
  return intervals.map((i) => (r + i) % 12);
}

// 构建指板：返回 [弦][品] = { note, pc, fret }
function buildFretboard(instrument) {
  return instrument.tuning.map((open) => {
    const cells = [];
    for (let fret = 0; fret <= instrument.fret_count; fret++) {
      const note = noteAtFret(open, fret);
      cells.push({ note, pc: pitchClass(note), fret });
    }
    return cells;
  });
}

// 在指板上标记命中音级；rootPc 命中则 isRoot=true
function highlightPositions(instrument, pitchClasses, rootPc) {
  const set = new Set(pitchClasses);
  return buildFretboard(instrument).map((string) =>
    string.map((cell) => ({
      ...cell,
      active: set.has(cell.pc),
      isRoot: cell.pc === rootPc,
      name: NOTE_NAMES[cell.pc],
    }))
  );
}

module.exports = {
  NOTE_NAMES,
  pitchClass,
  octaveOf,
  midiOf,
  noteNameFromMidi,
  noteAtFret,
  scalePitchClasses,
  buildFretboard,
  highlightPositions,
};
