# Audio integration

Fretroom uses Tone.js 15.5.79 and local samples for fretboard notes and Learning. Playback and arrangement live in `audio.js`. The app can still play synthesized notes if samples fail to load.

## Guitar notes and played examples

The guitar sampler uses [Tone.js Sampler](https://tonejs.github.io/docs/15.5.79/sampler/) with samples from the compact SFZ/FLAC edition of [FreePats FSBS Electric Guitar Clean #1](https://freepats.zenvoid.org/ElectricGuitar/clean-electric-guitar.html). The recordings are published under CC0 1.0. Use the SFZ mapping to identify the files and their original pitches. Keep the source and license information alongside any samples added to the app.

1. Serve the selected WAV files from the app. Start with one take per sampled pitch and spread the samples across the full fretboard range, MIDI 38–76 including Drop D. Check the lowest and highest notes for audible pitch-shifting artifacts.
2. Give `Tone.Sampler` a map from MIDI note numbers to the corresponding sample URLs. The sampler fills gaps by repitching nearby recordings. Pin the Tone.js version and use a browser-compatible build with Fretroom's static server.
3. Start audio from a user gesture. Preload and reuse one sampler for interactive playback, and keep the existing synthesized note available while a sample is loading or if it fails. Keep one live audio context for playback.
4. Route fret clicks through the existing string-and-fret to MIDI calculation. For the Learning example (**Послухати приклад**), use the same guitar samples and match the tab pitches and timing. The tab and audio share the pitches, fingerings, bend, and triplet-grid timing in `blues-phrase.js`. The bend uses playback-rate automation to move from D to E. Schedule all samples in the offline rendering context.

## Backing tracks

The A7 backing control (**Увімкнути A7 backing**) plays a one-bar metronome count-in followed by a four-bar A7 loop with drums, bass, and rhythm guitar at 72 BPM in 4/4. Schedule both buffers on the same audio clock so the loop starts exactly when the count-in ends. The example starts without a count-in. Keep audio local and document redistribution rights for any new assets. Use [AudioBufferSourceNode looping](https://developer.mozilla.org/en-US/docs/Web/API/AudioBufferSourceNode/loop) so that the loop repeats on the bar line. Stop both sources when stopping playback, switching modes, or leaving Learning.

[smplr](https://github.com/danigb/smplr#soundfont2) is an option for using a SoundFont bank. [Howler.js](https://howlerjs.com/) is an option for a player built around finished audio files.

## Bundled audio

- Guitar: FreePats FSBS Electric Guitar Clean #1, compact bridge pickup set, 2026-08-07. The eleven filenames use their SFZ root MIDI numbers. Samples were converted to mono WAV, trimmed, faded, and peak leveled. [FreePats source](https://freepats.zenvoid.org/ElectricGuitar/clean-electric-guitar.html) · [CC0 license](audio/guitar/LICENSE.txt)
- Drums: Virtuosity Drums by Versilian Studios and Karoryfer Samples, performed by Austin McMahon. Bass: Karoryfer Meatbass. Both are CC0 recordings sourced from [Keyboardia's documented sample adaptation](https://github.com/adewale/keyboardia/blob/aa67598560f8eaf2509a3ad4bc73edee2f8bea8a/app/public/instruments/LICENSE.md). The selected hits and pitches were converted to mono WAV, trimmed, faded, and peak leveled. The bass filenames reflect the source pitches.
- Tone.js: the pinned npm browser bundle is in `vendor/`. It is served locally and comes with its [MIT license](vendor/tone-LICENSE.txt).

## Checks before shipping

- Verify pitch at both ends of the fretboard in Standard and Drop D. Compare the played example with the tab.
- Listen through several loop boundaries for timing and clicks. Balance the mix so the guitar example is clear over the backing.
- Check the first play on desktop and mobile, switching modes, stopping, and leaving Learning while audio is active.
