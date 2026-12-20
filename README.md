# Fretroom

A local guitar practice studio built with browser JavaScript, HTML and CSS.

## Run

Install Python 3 and Node.js (for the optional syntax check). From this directory:

```sh
npm start
```

Open http://localhost:1234. No npm dependencies are required. Alternatively, serve the directory with any static HTTP server.

## Sections

- **Scales** — select a root, scale and tuning; switch between note and interval labels. Click a fret to hear a synthesized pitch. Major and natural minor scales include selectable diatonic triads.
- **Notes** — identify a highlighted fret. Answers use sharp note names. Accuracy and best streak are saved locally.
- **Learning** — check off practice tasks in a six-lesson blues and classic-rock curriculum.

Progress is saved in browser localStorage under `fretroom-progress-v1`. It stays in the current browser and is not synced. Clearing browser storage removes progress.

The original Gulp-based source remains in `src/` for reference. The current app runs from the root `index.html`.
