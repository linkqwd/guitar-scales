export const stepDuration = lesson => 60 / lesson.tempo / lesson.stepsPerBeat;
export const barSteps = lesson => 4 * lesson.stepsPerBeat;
export const noteMidi = (lesson, note) => lesson.strings[note.string] + note.fret;
export const heldDuration = (lesson, note) => note.length * stepDuration(lesson) - 0.028;
export const loopDuration = lesson => lesson.bars.length * barSteps(lesson) * stepDuration(lesson);

export function phrasePosition(lesson, elapsed, duration) {
  const step = stepDuration(lesson);
  const time = Math.max(0, elapsed) % duration;
  const barDuration = barSteps(lesson) * step;
  const bar = Math.min(lesson.bars.length - 1, Math.floor(time / barDuration));
  const barTime = time - bar * barDuration;
  const current = Math.floor(barTime / step);
  const notes = lesson.bars[bar].notes.filter(note => {
    const attack = note.step * step;
    return barTime >= attack && barTime < attack + note.length * step;
  });
  const bent = notes.some(note => note.bend && current > note.step);
  return {bar, step: current, notes, bent};
}
