import {barSteps, heldDuration, noteMidi, stepDuration} from './phrase.js';

const guitarNotes = [36, 41, 45, 48, 52, 55, 59, 64, 67, 71, 74];
const bassNotes = [33, 39, 42, 45];
const frequency = midi => 440 * 2 ** ((midi - 69) / 12);

let liveContext;
let interactiveGuitar;
let interactiveLoading;
let guitarBuffers;
let bandBuffers;

export function getAudioContext() {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  return liveContext ??= new AudioContext();
}

async function fetchSample(path) {
  const response = await fetch(new URL(path, import.meta.url));
  if (!response.ok) throw new Error(`Couldn't load ${path} (${response.status})`);
  return response.arrayBuffer();
}

export function preloadGuitar() {
  guitarBuffers ??= loadSamples('guitar', guitarNotes).then(files => {
    const decoder = new OfflineAudioContext(1, 1, 44100);
    return decodeSamples(decoder, files);
  }).catch(error => {
    guitarBuffers = undefined;
    console.warn('Fretroom guitar samples are unavailable.', error);
    return null;
  });
  return guitarBuffers;
}

async function loadSamples(directory, names, prefix = '') {
  const files = await Promise.all(names.map(async name => [
    name, await fetchSample(`./audio/${directory}/${prefix}${name}.wav`),
  ]));
  return Object.fromEntries(files);
}

async function decodeSamples(context, files) {
  const buffers = await Promise.all(Object.entries(files).map(async ([name, bytes]) => [
    name, await context.decodeAudioData(bytes.slice(0)),
  ]));
  return Object.fromEntries(buffers);
}

function sampler(context, urls, release = 0.09) {
  return new window.Tone.Sampler({context, urls, attack: 0.003, release}).toDestination();
}

export function playMidi(midi) {
  return playChord([midi]);
}

export async function playChord(pitches) {
  try {
    const context = getAudioContext();
    if (context.state === 'suspended') context.resume().catch(() => {});
    if (!interactiveGuitar && window.Tone) {
      interactiveLoading ??= preloadGuitar().then(buffers => {
        if (buffers) {
          const toneContext = new window.Tone.Context({context, lookAhead: 0});
          interactiveGuitar = sampler(toneContext, buffers);
        }
      }).catch(error => {
        console.warn('Fretroom could not prepare the guitar sampler.', error);
      }).finally(() => {
        interactiveLoading = undefined;
      });
      await Promise.race([interactiveLoading, new Promise(resolve => setTimeout(resolve, 120))]);
    }

    const start = context.currentTime;
    const level = 1 / Math.sqrt(pitches.length);
    pitches.forEach((midi, string) => {
      const time = start + string * 0.028;
      if (interactiveGuitar) {
        interactiveGuitar.triggerAttackRelease(frequency(midi), 0.8, time, 0.7 * level);
      } else {
        oscillatorNote(context, midi, time, 0.7, 0.14 * level, 'triangle');
      }
    });
  } catch {}
}

function oscillatorNote(context, midi, time, duration, volume, type = 'sine', bend = 0, bendTime = 0) {
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency(midi), time);
  if (bend) oscillator.frequency.exponentialRampToValueAtTime(frequency(midi + bend), time + bendTime);
  gain.gain.setValueAtTime(0, time);
  gain.gain.linearRampToValueAtTime(volume, time + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.001, time + duration);
  oscillator.connect(gain).connect(context.destination);
  oscillator.start(time);
  oscillator.stop(time + duration);
}

function metronomeClick(context, time, downbeat, volume = 1) {
  oscillatorNote(context, downbeat ? 84 : 77, time, 0.065, volume * (downbeat ? 0.055 : 0.024));
}

export function makePracticeCountIn(sampleRate, tempo) {
  const beatDuration = 60 / tempo;
  const beats = 4;
  const frames = Math.round(beats * beatDuration * sampleRate);
  const context = new OfflineAudioContext(1, frames, sampleRate);
  for (let beat = 0; beat < beats; beat++) {
    metronomeClick(context, beat * beatDuration, beat === 0, 3);
  }
  return context.startRendering();
}

function hit(context, buffer, time, volume) {
  const source = context.createBufferSource();
  const gain = context.createGain();
  source.buffer = buffer;
  gain.gain.value = volume;
  source.connect(gain).connect(context.destination);
  source.start(time);
}

function playBend(context, buffer, time, duration, velocity, semitones, bendTime) {
  const source = context.createBufferSource();
  const gain = context.createGain();
  // The recorded E is pitched down to D at the pick attack, then bent up to E.
  source.buffer = buffer;
  source.playbackRate.setValueAtTime(2 ** (-semitones / 12), time);
  source.playbackRate.exponentialRampToValueAtTime(1, time + bendTime);
  gain.gain.setValueAtTime(0, time);
  gain.gain.linearRampToValueAtTime(velocity, time + 0.01);
  gain.gain.setValueAtTime(velocity, time + duration - 0.06);
  gain.gain.linearRampToValueAtTime(0, time + duration);
  source.connect(gain).connect(context.destination);
  source.start(time);
  source.stop(time + duration);
}

function playExample(offline, lesson, lead, guitarSamples) {
  const step = stepDuration(lesson);
  lesson.bars.forEach(({notes}, bar) => {
    notes.forEach(note => {
      const {bend, dead} = note;
      const attack = note.attack ?? 0.7;
      const time = (bar * barSteps(lesson) + note.step) * step;
      const duration = dead ? 0.035 : heldDuration(lesson, note);
      const velocity = dead ? attack * 0.5 : attack;
      const midi = noteMidi(lesson, note);
      if (!lead) {
        oscillatorNote(offline, midi, time, duration, velocity * 0.23, 'triangle', bend, step);
      } else if (bend) {
        playBend(offline, guitarSamples[midi + bend], time, duration, velocity * 0.68, bend, step);
      } else {
        lead.triggerAttackRelease(frequency(midi), duration, time, velocity * 0.85);
      }
    });
  });
}

async function getBandBuffers(context) {
  bandBuffers ??= Promise.all([
    loadSamples('band', ['kick', 'snare', 'hat']),
    loadSamples('band', bassNotes, 'bass-'),
  ]).then(async ([drums, bass]) => Promise.all([
    decodeSamples(context, drums), decodeSamples(context, bass),
  ])).catch(error => {
    bandBuffers = undefined;
    console.warn('Fretroom band samples are unavailable.', error);
    return [];
  });
  return bandBuffers;
}

function leadGuitar(toneContext, buffers, drive) {
  if (!drive) return {lead: sampler(toneContext, buffers, 0.045), effects: []};
  const lead = new window.Tone.Sampler({context: toneContext, urls: buffers, attack: 0.003, release: 0.045});
  const distortion = new window.Tone.Distortion({context: toneContext, distortion: 0.55});
  const level = new window.Tone.Gain({context: toneContext, gain: 0.45});
  lead.chain(distortion, level, toneContext.destination);
  return {lead, effects: [distortion, level]};
}

function a7Shuffle(offline, beatDuration, drums, bass, guitar) {
  const bassLine = [33, 40, 42, 40, 33, 40, 43, 42, 33, 40, 42, 40, 33, 40, 43, 40];
  const chord = [45, 52, 55, 61, 64].map(frequency);
  bassLine.forEach((midi, index) => {
    const time = index * beatDuration;
    const beat = index % 4;
    const downbeat = beat === 0;

    if (drums) {
      hit(offline, drums.hat, time, 0.1);
      hit(offline, drums.hat, time + beatDuration * 2 / 3, 0.058);
      hit(offline, beat % 2 === 0 ? drums.kick : drums.snare, time, downbeat ? 0.27 : 0.2);
    }

    if (bass) bass.triggerAttackRelease(frequency(midi), 0.54, time, downbeat ? 0.35 : 0.28);
    else oscillatorNote(offline, midi, time, 0.43, 0.12);

    if (beat % 2 === 0) {
      if (guitar) {
        chord.forEach((note, string) => guitar.triggerAttackRelease(note, 0.38, time + string * 0.012, 0.083));
      } else {
        [55, 61, 64].forEach(note => oscillatorNote(offline, note, time, 0.51, 0.026, 'triangle'));
      }
    } else if (guitar) {
      chord.slice(2).forEach((note, string) => {
        const upbeat = time + beatDuration * 2 / 3;
        guitar.triggerAttackRelease(note, 0.12, upbeat + string * 0.009, 0.066);
      });
    }
  });
}

export async function makePracticeBuffer(lesson, mode, live) {
  const beatDuration = 60 / lesson.tempo;
  const beats = lesson.bars.length * 4;
  const shuffle = lesson.backing.kind === 'a7-shuffle';
  const frames = Math.round(beats * beatDuration * live.sampleRate);
  const offline = new OfflineAudioContext(1, frames, live.sampleRate);
  const band = shuffle ? getBandBuffers(live) : Promise.resolve([]);
  const guitarSamples = window.Tone ? await preloadGuitar() : null;
  const [drums, bassBuffers] = await band;
  const toneContext = window.Tone && (guitarSamples || bassBuffers)
    ? new window.Tone.OfflineContext(offline)
    : null;
  const guitar = shuffle && guitarSamples ? sampler(toneContext, guitarSamples) : null;
  const {lead, effects} = mode === 'example' && guitarSamples
    ? leadGuitar(toneContext, guitarSamples, lesson.tone === 'drive')
    : {lead: null, effects: []};
  const bass = toneContext && bassBuffers && sampler(toneContext, bassBuffers, 0.06);

  for (let beat = 0; beat < beats; beat++) metronomeClick(offline, beat * beatDuration, beat % 4 === 0);
  if (shuffle) a7Shuffle(offline, beatDuration, drums, bass, guitar);
  if (mode === 'example') playExample(offline, lesson, lead, guitarSamples);

  if (toneContext) {
    const rendered = await toneContext.render();
    guitar?.dispose();
    lead?.dispose();
    effects.forEach(effect => effect.dispose());
    bass?.dispose();
    toneContext.dispose();
    const sampled = Boolean(guitarSamples) && (!shuffle || Boolean(bass && drums));
    return {buffer: rendered.get(), sampled};
  }
  return {buffer: await offline.startRendering(), sampled: false};
}
