import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {barSections, guitarTracks} from '../gp-sections.js';
import {importer} from '../vendor/alphatab-1.9.0/alphaTab.min.mjs';
import lesson from '../lessons/symphony-of-destruction.js';

const track = frets => ({staves: [{bars: frets.map(fret => ({
  masterBar: {timeSignatureNumerator: 4, timeSignatureDenominator: 4},
  voices: [{beats: [{duration: 4, notes: [{string: 1, fret}]}]}],
}))}]});

test('section markers cover pickup, repeated labels and final bar without gaps', () => {
  const guitar = track([0, 1, 2, 3, 4, 5]);
  guitar.staves[0].bars[1].masterBar.section = {text: 'Intro'};
  guitar.staves[0].bars[3].masterBar.section = {text: 'Intro'};
  assert.deepEqual(barSections(guitar).map(s => [s.label, s.first, s.last]),
    [['Початок', 1, 1], ['Intro', 2, 3], ['Intro', 4, 6]]);
});

test('unmarked scores group repeating multi-bar phrases and keep transitions', () => {
  const sections = barSections(track([9, 0, 1, 0, 1, 0, 1, 8]));
  assert.deepEqual(sections.map(s => [s.first, s.last]), [[1, 1], [2, 7], [8, 8]]);
  assert.ok(sections.every(s => s.source === 'analysis'));
});

test('source section markers take precedence over an inferred lesson breakdown', () => {
  const guitar = track([0, 1, 2]);
  guitar.staves[0].bars[0].masterBar.section = {text: 'Intro'};
  const sections = barSections(guitar, [{first: 1, label: 'Inferred riff'}]);
  assert.deepEqual(sections, [{first: 1, last: 3, label: 'Intro', source: 'marker'}]);
});

test('invalid lesson boundaries cannot select bars outside the score', () => {
  const sections = barSections(track([0, 1, 2]), [
    {first: 2, label: 'Solo'}, {first: 0, label: 'Invalid'},
    {first: 2, label: 'Duplicate'}, {first: 99, label: 'Outside'},
  ]);
  assert.deepEqual(sections.map(s => [s.first, s.last]), [[1, 1], [2, 3]]);
});

test('all 135 GP4 bars and only both guitar tracks are available', () => {
  const score = importer.ScoreLoader.loadScoreFromBytes(new Uint8Array(readFileSync(
    new URL('../lessons/megadeth-symphony-of-destruction.gp4', import.meta.url))));
  const guitars = guitarTracks(score);
  assert.equal(score.masterBars.length, 135);
  assert.deepEqual(guitars.map(t => t.name.trim()), ['Dave Mustaine', 'Marty Friedman']);
  for (const guitar of guitars) {
    const sections = barSections(guitar, lesson.barSections);
    assert.equal(sections[0].first, 1);
    assert.equal(sections.at(-1).last, 135);
    assert.deepEqual(sections.find(s => s.label.startsWith('Main solo')),
      {first: 81, last: 92, label: 'Main solo · Marty Friedman', source: 'lesson'});
    assert.equal(sections.reduce((sum, s) => sum + s.last - s.first + 1, 0), 135);
  }
});

test('existing GP3 lessons still load and receive complete automatic grouping', () => {
  const score = importer.ScoreLoader.loadScoreFromBytes(new Uint8Array(readFileSync(
    new URL('../lessons/orion-main-riff.gp3', import.meta.url))));
  const guitars = guitarTracks(score);
  assert.equal(guitars.length, 1);
  const sections = barSections(guitars[0]);
  assert.equal(sections[0].first, 1);
  assert.equal(sections.at(-1).last, 52);
  assert.equal(sections.reduce((sum, s) => sum + s.last - s.first + 1, 0), 52);
});
