export const bluesTempo = 72;
export const stepsPerBeat = 3;
export const phraseStepDuration = 60 / bluesTempo / stepsPerBeat;
export const phraseNoteDuration = length => length * phraseStepDuration - 0.028;

// Each step is one triplet subdivision. Eighth-note upbeats use the last third.
export const bluesPhrase = [
  {title: 'Call · whole-step band до E', notes: [
    {step: 2, string: 'D', fret: 7, length: 1, attack: 0.64},
    {step: 3, string: 'G', fret: 5, length: 2, attack: 0.55},
    {step: 5, string: 'G', fret: 7, length: 4, attack: 0.82, bend: 2},
  ]},
  {title: 'Answer · короткі акценти', notes: [
    {step: 0, string: 'D', fret: 5, length: 1, attack: 0.61},
    {step: 2, string: 'D', fret: 7, length: 1, attack: 0.76},
    {step: 6, string: 'G', fret: 6, length: 2, attack: 0.72},
    {step: 8, string: 'B', fret: 5, length: 1, attack: 0.58},
    {step: 9, string: 'D', fret: 7, length: 1, attack: 0.8},
  ]},
  {title: 'Варіація · через Eb', notes: [
    {step: 2, string: 'D', fret: 7, length: 1, attack: 0.64},
    {step: 3, string: 'G', fret: 5, length: 2, attack: 0.55},
    {step: 5, string: 'G', fret: 7, length: 1, attack: 0.65},
    {step: 6, string: 'G', fret: 8, length: 2, attack: 0.52},
    {step: 8, string: 'B', fret: 5, length: 1, attack: 0.82},
  ]},
  {title: 'Закінчення · повернення на A', notes: [
    {step: 0, string: 'B', fret: 8, length: 2, attack: 0.79},
    {step: 2, string: 'B', fret: 5, length: 1, attack: 0.63},
    {step: 3, string: 'G', fret: 6, length: 2, attack: 0.69},
    {step: 5, string: 'G', fret: 5, length: 1, attack: 0.52},
    {step: 6, string: 'D', fret: 7, length: 5.75, attack: 0.79},
  ]},
];

export const phraseStrings = {B: 59, G: 55, D: 50};

export function phrasePosition(elapsed, loopDuration) {
  const time = Math.max(0, elapsed) % loopDuration;
  const barDuration = 4 * stepsPerBeat * phraseStepDuration;
  const bar = Math.min(bluesPhrase.length - 1, Math.floor(time / barDuration));
  const barTime = time - bar * barDuration;
  const step = Math.floor(barTime / phraseStepDuration);
  const note = bluesPhrase[bar].notes.find(note => {
    const attack = note.step * phraseStepDuration;
    return barTime >= attack && barTime < attack + phraseNoteDuration(note.length);
  });
  const bent = Boolean(note?.bend && step > note.step);
  return {bar, step, note, bent};
}
