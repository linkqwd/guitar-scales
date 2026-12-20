# Riff lessons

Learning lessons live in `lessons/`. Each lesson is one module, and `lessons/index.js` lists them by group. The header dropdown links to one list page per group (`#learning/phrases`, `#learning/riffs`), and each lesson opens at `#learning/<id>`. All of this is built from that list, so a new lesson needs no other code change. Lesson ids must differ from group ids.

There are two lesson kinds. Pick by the source the guitarist sends.

| Source | Kind | Rendering and audio |
|---|---|---|
| Guitar Pro file (.gp3, .gp4, .gp5) | `gp` | alphaTab draws fret numbers and technique marks such as palm mute, bends, and dead notes, without rhythm stems, in one horizontal row that scrolls with playback, and plays the file's tracks. See `gp-lesson.js`. |
| Screenshot, PDF, or text TAB | `phrase` | Fretroom's own TAB, fretboard, and Tone.js playback. See `phrase.js` and `audio.js`. |

Write learner-facing copy as described in [AGENTS.md](AGENTS.md). Use the [guitarist profile](GUITARIST_PROFILE.md) to choose tempo steps and practice passes.

## Choose the excerpt

A lesson covers one riff, usually 2–8 bars. Ask which bars and which track if the request does not say. Do not publish a whole song: the site is public on GitHub Pages.

## Guitar Pro file

The helper scripts need [PyGuitarPro](https://pypi.org/project/PyGuitarPro/) in a virtual environment outside the repository.

1. List the bars of the requested track to find the riff:
   `python tools/gp_dump.py song.gp3 "Rhythm Guitar 1"`
2. Keep only the riff bars and the tracks the lesson plays. Keep bass and drums for the play-along modes:
   `python tools/gp_trim.py song.gp3 lessons/<id>.gp3 34 37 "Rhythm Guitar 1,Bass,Drums"`
3. Create `lessons/<id>.js` with `kind: 'gp'`, `file`, `track` (the exact track name), `tempo`, and the copy fields. Use `lessons/orion-main-riff-gp.js` as the template.

alphaTab shows its "♪ alphaTab.net" attribution on scores with more than 10 bars or more than 2 rendered tracks. Never hide, cover, or crop it. Removing it needs permission from the maintainers: https://alphatab.net/docs/attribution

## Screenshot, PDF, or text TAB

1. Read the strings, frets, and rhythm. A text TAB usually has no note lengths. If the tempo or rhythm is not given, ask before writing the lesson.
2. Create `lessons/<id>.js` with `kind: 'phrase'`. Use `lessons/orion-main-riff-tab.js` as the template.
   - `stepsPerBeat`: 2 for eighths, 3 for a shuffle or triplets, 4 for sixteenths.
   - `counts`: the steps shown as TAB columns and their count labels. A note on a step that is not listed does not appear in the TAB.
   - `strings`: the open-string MIDI pitch of each string the riff uses, from high to low.
   - Notes: `step`, `string`, `fret`, `length` in steps, and optional `attack` (0–1), `bend` (semitones), and `dead`. Notes on the same step sound together.
   - `tone`: `clean`, or `drive` for distortion. `backing.kind`: `click` or `a7-shuffle`.
3. Compare the rendered TAB with the source bar by bar.

## Lesson page behaviour

Both lesson kinds share these controls. Keep them working in both when you change either renderer.

- **Відлік метрономом** and **Автопрокрутка TAB** checkboxes sit in the Табулатура panel header. Their values are shared by all lessons and saved in localStorage (`fretroom-progress-v1`, field `playback`). Both default to on.
- With count-in on, every start plays 4 clicks first: the play button, the space key, the example, the backing, and a click on the TAB. With it off, playback starts at once.
- With auto-scroll on, the view follows the sounding note: alphaTab scrolls its single TAB row, and phrase lessons center the playing bar vertically in the viewport and scroll the bar's TAB block sideways on narrow screens. The fretboard always follows the note.
- While a phrase lesson's fretboard is visible, TAB auto-scroll is suspended without changing the saved auto-scroll preference. TAB auto-scroll applies again when the fretboard is hidden.
- The space key starts and stops playback on any lesson page, whatever has focus. In phrase lessons it starts the example and stops whatever is playing.
- In Guitar Pro lessons, a click on a note in the TAB stops playback, moves the cursor there, and starts from that note after the count-in. The beat cursor is not animated, so it stays on the clicked note during the count-in.
- Guitar Pro lessons have a desktop bar-range editor below the TAB. Its modal shows the full TAB in wrapped rows; number inputs or mouse dragging select whole bars, including across rows, with edge scrolling. Apply or Enter sets the loop and cursor to that range, including after mouse selection; “Усі такти” followed by Apply restores the full loop. The close icon, Escape, or a click on the backdrop cancels edits. Opening pauses playback. With count-in enabled, every repeat of an applied bar range starts with the normal metronome count-in; with count-in disabled, repeats remain continuous. A click outside the applied range in the main TAB clears the range and starts at the clicked note.
- Guitar Pro lessons show fret numbers and technique marks (P.M., bends, dead notes) without rhythm stems. Mixing modes play the guitar alone, with the band, or the band without the guitar, at 50, 75, or 100% speed.

## Source preference

When a GP lesson replaces a transcription of the same riff, set `replaces` to the phrase lesson id. The registry shows only the GP lesson and redirects the old phrase URL to it. Keep the phrase module and renderer for lessons supplied only as screenshots, PDFs, or text TAB.

GP lessons include a “Що тренує цей риф” explanation. “Показати на грифі” displays the selected guitar track's tuning and fret positions directly from the GP score, highlighting its active beats during playback in every mixing mode. An applied bar range limits fretboard markers to pitched notes used in those bars, updating immediately when the range changes. Resetting the range restores markers for the full excerpt; dead notes do not create pitched markers. In both lesson kinds, showing or hiding the fretboard only changes its visibility and leaves playback unchanged. The GP TAB retains its independent auto-scroll preference.

## Register and check

1. Add the lesson to a group in `lessons/index.js`.
2. Run `npm run check`.
3. Open `#learning/<id>` from `npm start` at desktop width and at 320px. Play the example and check that the TAB, the fretboard highlight, and the sound line up.
4. Ask the guitarist to compare the example with the original recording by ear. An agent cannot hear the audio.

GP lesson modules can provide `tabHelp` for contextual TAB explanations. The renderer shows it from the “Табулатура” heading and info icon on hover or keyboard focus; Escape dismisses it. Keep tuning details in `tabIntro` so they remain visible.
