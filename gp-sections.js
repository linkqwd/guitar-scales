// Guitar Pro uses General MIDI programs 24–31 for guitars (zero based).
export function guitarTracks(score) {
  return score.tracks.filter(track => !track.isPercussion &&
    track.playbackInfo.program >= 24 && track.playbackInfo.program <= 31 &&
    track.staves.some(staff => staff.stringTuning.tunings.length));
}

function fingerprint(bar) {
  const voices = bar.voices.map(voice => voice.beats.map(beat => [beat.duration, beat.dots,
    beat.tupletNumerator, beat.tupletDenominator,
    beat.notes.map(note => [note.string, note.fret, note.isDead, note.isTieDestination])]));
  return JSON.stringify([bar.masterBar.timeSignatureNumerator, bar.masterBar.timeSignatureDenominator, voices]);
}

export function barSections(track, supplied = []) {
  const bars = track.staves[0].bars;
  const count = bars.length;
  const markers = bars.flatMap((bar, index) => bar.masterBar.section
    ? [{first: index + 1, label: bar.masterBar.section.text || bar.masterBar.section.marker || 'Section'}] : []);
  const starts = markers.length ? markers : supplied;
  if (starts.length) {
    const valid = starts.filter(section => Number.isInteger(section.first) && section.first >= 1 && section.first <= count)
      .sort((a, b) => a.first - b.first).filter((section, index, all) => !index || section.first !== all[index - 1].first);
    if (valid.length) {
      if (valid[0].first > 1) valid.unshift({first: 1, label: 'Початок'});
      return valid.map((section, index) => ({...section, last: (valid[index + 1]?.first ?? count + 1) - 1,
        source: markers.length ? 'marker' : 'lesson'}));
    }
  }
  // Without section markers, group exact recurring phrases. Do not invent song
  // structure names: repeats alone cannot distinguish a verse from a chorus.
  const keys = bars.map(fingerprint);
  const repeatedLength = start => {
    for (let size = 1; size <= 8 && start + size * 2 <= count; size++) {
      if (keys.slice(start, start + size).every((key, i) => key === keys[start + size + i])) return size;
    }
    return 0;
  };
  const result = [];
  const names = new Map();
  for (let start = 0; start < count;) {
    const size = repeatedLength(start);
    let end = start + (size || 1);
    if (size) {
      while (end + size <= count && keys.slice(start, start + size).every((key, i) => key === keys[end + i])) end += size;
    } else {
      while (end < count && !repeatedLength(end)) end++;
    }
    const key = keys.slice(start, start + (size || end - start)).join('|');
    if (!names.has(key)) names.set(key, names.size + 1);
    result.push({first: start + 1, last: end, label: `${size ? 'Повторювана фраза' : 'Перехід / фраза'} ${names.get(key)}`, source: 'analysis'});
    start = end;
  }
  return result;
}
