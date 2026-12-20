import test from 'node:test';
import assert from 'node:assert/strict';
import {restartPlayback} from '../gp-playback.js';

function player(state = 0, range = null) {
  const listeners = new Set();
  const calls = [];
  return {isReadyForPlayback: true, playerState: state, playbackRange: range,
    tickPosition: 9999, calls,
    playerStateChanged: {on(fn) {listeners.add(fn); return () => listeners.delete(fn);}},
    pause() {calls.push('pause');},
    play() {calls.push(['play', this.tickPosition]);},
    emit(state) {this.playerState = state; [...listeners].forEach(fn => fn({state}));},
  };
}

test('restart from pause honors the range start and leaves playback options intact', () => {
  const p = player(0, {startTick: 12345, endTick: 16000});
  p.playbackSpeed = 0.75;
  p.countInVolume = 1;
  restartPlayback(p);
  assert.deepEqual(p.calls, [['play', 12345]]);
  assert.deepEqual(p.playbackRange, {startTick: 12345, endTick: 16000});
  assert.equal(p.playbackSpeed, 0.75);
  assert.equal(p.countInVolume, 1);
});

test('playing restart waits for worker pause then seeks to the score start', () => {
  const p = player(1);
  restartPlayback(p);
  assert.deepEqual(p.calls, ['pause']);
  p.emit(1);
  assert.deepEqual(p.calls, ['pause']);
  p.emit(0);
  assert.deepEqual(p.calls, ['pause', ['play', 0]]);
  p.emit(0);
  assert.equal(p.calls.length, 2);
});

test('canceling or leaving the lesson prevents a pending restart', () => {
  const p = player(1, {startTick: 800, endTick: 2000});
  const cancel = restartPlayback(p);
  cancel();
  p.emit(0);
  assert.deepEqual(p.calls, ['pause']);
  const old = player(1);
  restartPlayback(old, () => false);
  old.emit(0);
  assert.deepEqual(old.calls, ['pause']);
});

test('a new restart replaces the pending seek and uses the latest applied range', () => {
  const p = player(1);
  const cancel = restartPlayback(p);
  cancel();
  restartPlayback(p);
  p.playbackRange = {startTick: 960, endTick: 2000};
  p.emit(0);
  assert.deepEqual(p.calls, ['pause', 'pause', ['play', 960]]);
});

test('restart is ignored until the player is ready', () => {
  const p = player();
  p.isReadyForPlayback = false;
  restartPlayback(p);
  assert.deepEqual(p.calls, []);
  assert.doesNotThrow(() => restartPlayback(null));
});
