# Fretroom

A local guitar practice studio built with browser JavaScript, HTML and CSS.

## Run

Install Python 3 and Node.js (for the optional syntax check). From this directory:

```sh
npm start
```

Open http://localhost:1234. No npm dependencies are required. Alternatively, serve the directory with any static HTTP server.

## Sections

- **Scales** — explore scales and listen to sampled guitar notes. Select a basic major, minor, or dominant seventh chord to see and hear its guitar fingering. Major and natural minor scales also include selectable diatonic triads.
- **Notes** — identify a highlighted fret, or switch to Chords to identify major, minor, and dominant seventh chords by shape or sound. The two modes track accuracy and best streak separately.
- **Learning** — open Фрази or Рифи from the Learning menu in the header and choose a lesson from the list. Phrases include a four-bar blues-rock shuffle with a whole-step bend, an A7 backing loop, a played example, and a listening checklist. Riffs come from Guitar Pro files, rendered and played with alphaTab, or from text tablature on Fretroom's own TAB and fretboard. See [RIFF_LESSONS.md](RIFF_LESSONS.md).
- **Theory** — open lesson terms in a separate tab for fretboard examples and short practice prompts.

Progress and the Guitar Pro lesson's count-in and TAB auto-scroll settings are saved in browser localStorage under `fretroom-progress-v1`. It stays in the current browser and is not synced. Clearing browser storage removes progress.

The original Gulp-based source remains in `src/` for reference. The current app runs from the root `index.html`.
