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
- **Learning** — practice a four-bar blues-rock shuffle with a whole-step bend and an improvised ending with tablature, a four-bar A7 backing loop with drums, bass, and rhythm guitar, a played example, and a listening checklist.
- **Theory** — open lesson terms in a separate tab for fretboard examples and short practice prompts.

Progress is saved in browser localStorage under `fretroom-progress-v1`. It stays in the current browser and is not synced. Clearing browser storage removes progress.

The original Gulp-based source remains in `src/` for reference. The current app runs from the root `index.html`.
