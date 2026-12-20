const vendor = new URL('./vendor/alphatab-1.9.0/', import.meta.url).href;
let library;
let api = null;

function themeColor(name) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

export function stopScore() {
  api?.destroy();
  api = null;
}

export async function mountScore(element, lesson, {autoScroll, countIn, onReady, onState, onError}) {
  stopScore();
  try {
    library ??= import('./vendor/alphatab-1.9.0/alphaTab.min.mjs');
    const [alphaTab, bytes] = await Promise.all([
      library,
      fetch(new URL(lesson.file, location.href)).then(response => {
        if (!response.ok) throw new Error(`Couldn't load ${lesson.file} (${response.status})`);
        return response.arrayBuffer();
      }),
    ]);
    if (!element.isConnected) return;
    const text = themeColor('--text');
    const muted = themeColor('--muted');
    const current = new alphaTab.AlphaTabApi(element, {
      core: {fontDirectory: `${vendor}font/`},
      display: {
        layoutMode: 'Horizontal',
        staveProfile: 'Tab',
        resources: {
          staffLineColor: muted,
          barSeparatorColor: muted,
          barNumberColor: muted,
          mainGlyphColor: text,
          secondaryGlyphColor: muted,
          scoreInfoColor: text,
        },
      },
      notation: {
        rhythmMode: 'Hidden',
        elements: new Map([['EffectDynamics', false], ['TrackNames', false]]),
      },
      player: {
        enablePlayer: true,
        enableCursor: true,
        enableAnimatedBeatCursor: false,
        enableSeekToClick: true,
        enablePlaybackRangeSelection: false,
        resetPlaybackRangeOnClick: false,
        soundFont: `${vendor}soundfont/sonivox.sf3`,
        scrollMode: autoScroll ? 'Continuous' : 'Off',
        scrollElement: element.parentElement,
      },
    });
    api = current;
    current.isLooping = true;
    current.countInVolume = countIn ? 1 : 0;
    current.metronomeVolume = 0;
    current.playerReady.on(() => onReady(current));
    current.playerStateChanged.on(event => onState(event.state === 1));
    current.error.on(onError);
    current.beatMouseUp.on(beat => {
      if (!beat || !current.isReadyForPlayback) return;
      const start = () => {
        current.tickPosition = beat.absolutePlaybackStart;
        current.play();
      };
      if (current.playerState !== 1) return start();
      // play() is ignored until the worker reports the pause, so wait for it.
      const off = current.playerStateChanged.on(event => {
        if (event.state === 1) return;
        off();
        start();
      });
      current.pause();
    });
    const score = alphaTab.importer.ScoreLoader.loadScoreFromBytes(new Uint8Array(bytes), current.settings);
    const track = score.tracks.findIndex(t => t.name.trim() === lesson.track);
    if (track < 0) throw new Error(`Track ${lesson.track} is missing in ${lesson.file}`);
    current.renderScore(score, [track]);
  } catch (error) {
    onError(error);
  }
}

export function playPause() {
  api?.playPause();
}

export function setAutoScroll(on) {
  if (!api) return;
  api.settings.player.scrollMode = on ? 1 : 0;
  api.updateSettings();
}

export function setCountIn(on) {
  if (api) api.countInVolume = on ? 1 : 0;
}

export function setSpeed(value) {
  if (api) api.playbackSpeed = value;
}

export function setMix(mode, trackName) {
  if (!api?.score) return;
  const tracks = api.score.tracks;
  const guitar = tracks.filter(t => t.name.trim() === trackName);
  api.changeTrackSolo(tracks, false);
  api.changeTrackMute(tracks, false);
  if (mode === 'solo') api.changeTrackSolo(guitar, true);
  if (mode === 'minus') api.changeTrackMute(guitar, true);
}
