// Fingerings are listed from the lowest string to the highest. Null means muted.
export const chordGroups = [
  {
    title: 'Major',
    suffix: '',
    intervals: '1–3–5',
    fingerings: {
      C: [null, 3, 2, 0, 1, 0],
      A: [null, 0, 2, 2, 2, 0],
      G: [3, 2, 0, 0, 0, 3],
      E: [0, 2, 2, 1, 0, 0],
      D: [null, null, 0, 2, 3, 2],
      F: [null, null, 3, 2, 1, 1],
    },
  },
  {
    title: 'Minor',
    suffix: 'm',
    intervals: '1–♭3–5',
    fingerings: {
      A: [null, 0, 2, 2, 1, 0],
      E: [0, 2, 2, 0, 0, 0],
      D: [null, null, 0, 2, 3, 1],
    },
  },
  {
    title: 'Dominant 7',
    suffix: '7',
    intervals: '1–3–5–♭7',
    fingerings: {
      A: [null, 0, 2, 0, 2, 0],
      D: [null, null, 0, 2, 1, 2],
      E: [0, 2, 0, 1, 0, 0],
      G: [3, 2, 0, 0, 0, 1],
      C: [null, 3, 2, 3, 1, 0],
      B: [null, 2, 1, 2, 0, 2],
    },
  },
];

export const chordShapes = Object.fromEntries(chordGroups.flatMap(group =>
  Object.entries(group.fingerings).map(([root, frets]) => [
    root + group.suffix, {root, frets},
  ]),
));

export function chordFrets(shape, dropD) {
  const [bass, ...otherFrets] = shape.frets;
  // Keep the bass pitch when the sixth string is tuned two semitones lower.
  return [dropD && bass !== null ? bass + 2 : bass, ...otherFrets].reverse();
}

function shuffled(items) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function newChordQuestion(previous) {
  const [answer, ...others] = shuffled(Object.keys(chordShapes).filter(name => name !== previous));
  // Keep the last chord available as a distractor, even though it cannot repeat as the answer.
  if (previous) others.push(previous);
  const {root} = chordShapes[answer];
  const sameRoot = others.filter(name => chordShapes[name].root === root);
  const sameQuality = others.filter(name => chordShapes[name].root !== root && name.slice(1) === answer.slice(1));
  const distractors = [...new Set([...sameRoot, ...sameQuality, ...others])].slice(0, 3);
  return {answer, choices: shuffled([answer, ...distractors]), wrong: [], solved: false};
}
