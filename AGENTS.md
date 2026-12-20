# Repository guidance

- Write repository documentation and rules in English. Write learner-facing lesson descriptions, theory, and practice instructions in Ukrainian with English guitar and music theory terms. Use Latin note names such as A, B, C#, and Eb. In lesson copy, use the player's spelling “band” and “bands” (for example, “whole-step band”).
- When designing lessons or exercises, use [the guitarist profile](GUITARIST_PROFILE.md) for the player's goals, experience, and practice preferences.
- When changing note playback or lesson audio, follow the [audio integration guide](AUDIO_GUIDE.md).
- When adding a riff lesson from a Guitar Pro file, a screenshot, a PDF, or a text TAB, follow the [riff lesson guide](RIFF_LESSONS.md).
- Learning lessons are data modules in `lessons/`, grouped in `lessons/index.js`. Add a lesson by adding a module and one registry line. Change the shared renderers (`app.js`, `phrase.js`, `gp-lesson.js`, `audio.js`) only when a lesson needs a capability they lack, and keep every existing lesson working.
- Keep both lesson kinds consistent. A playback control added to one kind belongs in the other too, unless the guitarist asks otherwise. The current shared controls and their behaviour are listed in [the riff lesson guide](RIFF_LESSONS.md#lesson-page-behaviour).
- Every page stays usable at 320px wide with no horizontal page scroll. Wide TAB scrolls inside its own block.
- The site is public on GitHub Pages and deploys from `master`. The "Stage site files" step in `.github/workflows/pages.yml` copies an explicit file list: update it whenever you add, rename, or remove a file or folder the page loads. Publish riff excerpts, not whole songs, and keep license files next to vendored code and audio.
- Before finishing a change, run `npm run check`, open the changed pages from `npm start` at desktop width and at 320px, and try the controls you touched. An agent cannot hear audio, so ask the guitarist to confirm how anything new sounds.
