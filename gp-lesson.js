import {barSections, guitarTracks} from './gp-sections.js';
import {restartPlayback} from './gp-playback.js';

const vendor = new URL('./vendor/alphatab-1.9.0/', import.meta.url).href;
let library;
let api = null;
let rangeEditor = null;
let selectedBars = null;
let rangeButton = null;
let rangeChanged = null;
let trackChanged = null;
let sectionStarts = [];
let mixMode = 'solo';
let cancelRestart = () => {};

function themeColor(name) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

export function stopScore() {
  cancelRestart();
  rangeEditor?.();
  selectedBars = null;
  rangeButton = null;
  rangeChanged = null;
  trackChanged = null;
  sectionStarts = [];
  api?.destroy();
  api = null;
}

export async function mountScore(element, lesson, {autoScroll, countIn, onReady, onState, onError, onScore, onBeats, onRangeChange}) {
  stopScore();
  rangeChanged = onRangeChange;
  trackChanged = onScore;
  sectionStarts = lesson.barSections ?? [];
  mixMode = 'solo';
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
    let restartAfterRange = false;
    current.playerFinished.on(() => {
      restartAfterRange = api === current && !!selectedBars && current.countInVolume > 0 && !rangeEditor;
    });
    current.playerStateChanged.on(event => {
      // finished arrives before the worker reports stop. Start a fresh play only
      // after that stop so alphaTab schedules its normal count-in again.
      if (event.state !== 1 && restartAfterRange) {
        restartAfterRange = false;
        if (api === current && selectedBars && current.playbackRange && !rangeEditor) {
          current.tickPosition = current.playbackRange.startTick;
          current.play();
          return;
        }
      }
      onState(event.state === 1);
    });
    current.error.on(onError);
    current.activeBeatsChanged.on(event => onBeats?.(event.activeBeats));
    current.beatMouseUp.on(beat => {
      if (!beat || !current.isReadyForPlayback) return;
      const start = () => {
        const tick = beat.absolutePlaybackStart;
        if (current.playbackRange && (tick < current.playbackRange.startTick || tick > current.playbackRange.endTick)) {
          current.playbackRange = null;
          selectedBars = null;
          updateRangeLoop();
          updateRangeButton();
        }
        current.tickPosition = tick;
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
    const guitars = guitarTracks(score);
    const guitar = guitars.find(t => t.name.trim() === lesson.track) ?? guitars[0];
    if (!guitar) throw new Error(`No guitar tracks in ${lesson.file}`);
    const track = guitar.index;
    onScore?.(guitar, guitars);
    current.renderScore(score, [track]);
  } catch (error) {
    onError(error);
  }
}

export function playPause() {
  cancelRestart();
  api?.playPause();
}

export function restartScore() {
  cancelRestart();
  const current = api;
  cancelRestart = restartPlayback(current, () => api === current && !rangeEditor);
}

export function setAutoScroll(on) {
  if (!api) return;
  api.settings.player.scrollMode = on ? 1 : 0;
  api.updateSettings();
}

export function setCountIn(on) {
  if (api) {
    api.countInVolume = on ? 1 : 0;
    updateRangeLoop();
  }
}

export function setSpeed(value) {
  if (api) api.playbackSpeed = value;
}

export function setMix(mode) {
  mixMode = mode;
  if (!api?.score) return;
  const tracks = api.score.tracks;
  const guitar = api.tracks;
  api.changeTrackSolo(tracks, false);
  api.changeTrackMute(tracks, false);
  if (mode === 'solo') api.changeTrackSolo(guitar, true);
  if (mode === 'minus') api.changeTrackMute(guitar, true);
}

export function selectGuitarTrack(index) {
  cancelRestart();
  if (!api?.isReadyForPlayback) return;
  const guitars = guitarTracks(api.score);
  const track = guitars.find(track => track.index === Number(index));
  if (!track || track === api.tracks[0]) return;
  rangeEditor?.();
  api.pause();
  api.renderTracks([track]);
  trackChanged?.(track, guitars);
  setMix(mixMode);
  updateRangeButton();
}

function updateRangeLoop() {
  if (api) api.isLooping = !selectedBars || api.countInVolume === 0;
}

function updateRangeButton() {
  rangeChanged?.(selectedBars);
  if (rangeButton) rangeButton.textContent = selectedBars
    ? `Діапазон тактів: ${selectedBars[0]}–${selectedBars[1]}`
    : 'Обрати діапазон тактів';
}

export async function openRangeEditor(button) {
  const current = api;
  if (!current?.isReadyForPlayback || rangeEditor) return;
  cancelRestart();
  current.pause();
  rangeButton = button;
  const alphaTab = await library;
  if (api !== current || !button.isConnected) return;
  const bars = current.tracks[0].staves[0].bars;
  const count = bars.length;
  const sections = barSections(current.tracks[0], sectionStarts);
  let draft = selectedBars ? [...selectedBars] : [1, count];
  const dialog = document.createElement('dialog');
  dialog.className = 'gp-range-dialog';
  dialog.setAttribute('aria-labelledby', 'gp-range-title');
  dialog.lang = 'uk';
  dialog.innerHTML = `
    <div class="gp-range-header">
      <div class="panel-head"><h2 id="gp-range-title">Діапазон тактів</h2><button type="button" class="btn gp-range-close" data-close aria-label="Закрити"><svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button></div>
      <p class="sub" id="gp-range-help">Задай перший і останній такт або затисни ліву кнопку миші на TAB і тягни вправо, вліво чи між рядками. Повтор охопить цілі такти. Натисни Enter, щоб застосувати вибір.</p>
      <label class="field gp-section-field"><span>Готові секції</span><select data-section aria-describedby="gp-section-help"><option value="">Власний діапазон</option></select></label>
      <p class="sub" id="gp-section-help"></p>
      <form class="controls" aria-describedby="gp-range-help">
        <label class="field"><span>Від такту</span><input name="first" type="number" min="1" max="${count}" required></label>
        <label class="field"><span>До такту включно</span><input name="last" type="number" min="1" max="${count}" required></label>
        <button class="btn primary" type="submit">Застосувати</button>
        <button class="btn" type="button" data-reset>Усі такти</button>
        <span class="sub" role="status" data-range-status></span>
      </form>
    </div>
    <div class="gp-range-scroll"><div class="gp-range-score"></div><div class="gp-range-overlay" aria-hidden="true"></div></div>`;
  document.body.append(dialog);
  const form = dialog.querySelector('form');
  const first = form.elements.first;
  const last = form.elements.last;
  const sectionSelect = dialog.querySelector('[data-section]');
  sections.forEach((section, index) => {
    const option = document.createElement('option');
    option.value = index;
    option.textContent = `${section.label} · такти ${section.first}–${section.last}`;
    sectionSelect.append(option);
  });
  dialog.querySelector('#gp-section-help').textContent = sections.some(section => section.source === 'analysis')
    ? 'Орієнтовне групування за повторенням нот і ритму. Файл не містить назв секцій; межі можна змінити вручну.'
    : sections.some(section => section.source === 'lesson')
      ? 'Орієнтовна розбивка уроку. Обери секцію, перевір межі на TAB і натисни «Застосувати».'
      : 'Секції з міток Guitar Pro. Обери секцію й натисни «Застосувати».';
  const scroll = dialog.querySelector('.gp-range-scroll');
  const scoreElement = dialog.querySelector('.gp-range-score');
  const overlay = dialog.querySelector('.gp-range-overlay');
  let editor;
  let anchor = null;
  let pointer = null;
  let lastPointer = null;
  let frame = null;
  let bounds = [];
  const paint = () => {
    overlay.replaceChildren();
    for (const {index, rect} of bounds) {
      if (index < draft[0] || index > draft[1]) continue;
      const block = document.createElement('div');
      block.className = 'gp-range-selected';
      Object.assign(block.style, {left: `${rect.x}px`, top: `${rect.y}px`, width: `${rect.w}px`, height: `${rect.h}px`});
      overlay.append(block);
    }
  };
  const sync = () => {
    first.value = draft[0];
    last.value = draft[1];
    last.setCustomValidity('');
    const sectionIndex = sections.findIndex(section => section.first === draft[0] && section.last === draft[1]);
    sectionSelect.value = sectionIndex < 0 ? '' : String(sectionIndex);
    dialog.querySelector('[data-range-status]').textContent = `Такти ${draft[0]}–${draft[1]} · ${draft[1] - draft[0] + 1} з ${count}`;
    paint();
  };
  const cleanup = () => {
    cancelAnimationFrame(frame);
    editor?.destroy();
    dialog.remove();
    document.body.classList.remove('gp-range-open');
    rangeEditor = null;
    if (button.isConnected) button.focus({preventScroll: true});
  };
  rangeEditor = cleanup;
  dialog.addEventListener('close', cleanup, {once: true});
  dialog.querySelector('[data-close]').onclick = () => dialog.close();
  const outside = event => {
    const rect = dialog.getBoundingClientRect();
    return event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom;
  };
  let backdropPress = false;
  dialog.addEventListener('pointerdown', event => { backdropPress = event.target === dialog && outside(event); });
  dialog.addEventListener('click', event => {
    if (backdropPress && event.target === dialog && outside(event)) dialog.close();
    backdropPress = false;
  });
  dialog.querySelector('[data-reset]').onclick = () => { draft = [1, count]; sync(); };
  sectionSelect.onchange = () => {
    if (sectionSelect.value === '') return;
    const section = sections[Number(sectionSelect.value)];
    draft = [section.first, section.last];
    sync();
    const rect = bounds.find(bar => bar.index === draft[0])?.rect;
    if (rect) scroll.scrollTop = Math.max(0, rect.y - 20);
  };
  form.addEventListener('input', () => {
    last.setCustomValidity('');
    if (!first.validity.valid || !last.validity.valid) return;
    if (+first.value > +last.value) {
      last.setCustomValidity('Останній такт має бути не раніше першого.');
      return;
    }
    draft = [+first.value, +last.value];
    sync();
  });
  dialog.addEventListener('keydown', event => {
    if (event.key !== 'Enter' || event.isComposing || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    if (!event.repeat) form.requestSubmit();
  });
  form.onsubmit = event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const start = bars[draft[0] - 1].masterBar;
    const end = bars[draft[1] - 1].masterBar;
    selectedBars = draft[0] === 1 && draft[1] === count ? null : [...draft];
    current.playbackRange = selectedBars ? {startTick: start.start, endTick: end.start + end.calculateDuration() - 1} : null;
    updateRangeLoop();
    current.tickPosition = start.start;
    updateRangeButton();
    dialog.close();
  };
  // A dedicated renderer keeps the lesson's horizontal TAB and playback intact.
  dialog.showModal();
  document.body.classList.add('gp-range-open');
  editor = new alphaTab.AlphaTabApi(scoreElement, {
    core: {fontDirectory: `${vendor}font/`},
    display: {layoutMode: 'Page', staveProfile: 'Tab', resources: current.settings.display.resources},
    notation: {rhythmMode: 'Hidden', elements: new Map([['EffectDynamics', false], ['TrackNames', false]])},
    player: {enablePlayer: false, enableCursor: false, enableUserInteraction: false},
  });
  editor.renderer.postRenderFinished.on(() => {
    bounds = bars.map((bar, index) => ({index: index + 1, rect: editor.renderer.boundsLookup?.findMasterBarByIndex(bar.index)?.realBounds})).filter(item => item.rect);
    paint();
  });
  const selectAt = event => {
    const origin = scoreElement.getBoundingClientRect();
    const x = event.clientX - origin.left;
    const y = event.clientY - origin.top;
    let nearest = null;
    let distance = Infinity;
    for (const bar of bounds) {
      const r = bar.rect;
      const dx = Math.max(r.x - x, 0, x - r.x - r.w);
      const dy = Math.max(r.y - y, 0, y - r.y - r.h);
      const d = dy * dy * 100 + dx * dx;
      if (d < distance) { nearest = bar.index; distance = d; }
    }
    if (!nearest) return;
    anchor ??= nearest;
    draft = [Math.min(anchor, nearest), Math.max(anchor, nearest)];
    sync();
  };
  const dragScroll = () => {
    if (pointer === null) return;
    const r = scroll.getBoundingClientRect();
    const y = lastPointer.clientY;
    const delta = y < r.top + 45 ? -14 : y > r.bottom - 45 ? 14 : 0;
    if (delta) { scroll.scrollTop += delta; selectAt(lastPointer); }
    frame = requestAnimationFrame(dragScroll);
  };
  scroll.addEventListener('pointerdown', event => {
    if (event.button !== 0 || event.pointerType !== 'mouse' || !bounds.length) return;
    event.preventDefault();
    pointer = event.pointerId;
    anchor = null;
    lastPointer = event;
    scroll.setPointerCapture(pointer);
    selectAt(event);
    dragScroll();
  });
  scroll.addEventListener('pointermove', event => {
    if (event.pointerId !== pointer) return;
    lastPointer = event;
    selectAt(event);
  });
  const endDrag = () => { pointer = null; anchor = null; cancelAnimationFrame(frame); };
  scroll.addEventListener('pointerup', endDrag);
  scroll.addEventListener('pointercancel', endDrag);
  scroll.addEventListener('lostpointercapture', endDrag);
  sync();
  editor.renderScore(current.score, current.tracks.map(track => track.index));
}
