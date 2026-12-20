"""Print one track of a Guitar Pro 3-5 file as beats, strings and frets.

Usage: python tools/gp_dump.py FILE "TRACK NAME" [BAR ...]
Needs PyGuitarPro (pip install pyguitarpro).
"""
import sys

import guitarpro

STRINGS = 'eBGDAE'


def note_text(note):
    text = f'{STRINGS[note.string - 1]}{note.value}'
    if note.type == guitarpro.NoteType.dead:
        text += '(x)'
    elif note.type == guitarpro.NoteType.tie:
        text += '~'
    if note.effect.palmMute:
        text += ' pm'
    if note.effect.isBend:
        text += ' bend'
    if note.effect.slides:
        text += ' slide'
    if note.effect.hammer:
        text += ' h/p'
    return text


def main():
    path, name, *bars = sys.argv[1:]
    song = guitarpro.parse(path)
    track = next(t for t in song.tracks if t.name.strip() == name)
    print(f'{song.artist} - {song.title} · {track.name.strip()} · {song.tempo} BPM')
    numbers = [int(bar) for bar in bars] or range(1, len(track.measures) + 1)
    for number in numbers:
        measure = track.measures[number - 1]
        signature = measure.header.timeSignature
        print(f'bar {number} · {signature.numerator}/{signature.denominator.value}')
        for beat in measure.voices[0].beats:
            duration = beat.duration
            length = f'1/{duration.value}' + ('.' if duration.isDotted else '')
            if duration.tuplet.enters != 1:
                length += f' {duration.tuplet.enters}:{duration.tuplet.times}'
            notes = ' '.join(note_text(n) for n in sorted(beat.notes, key=lambda n: -n.string))
            print(f'  {length:8} {notes or "rest"}')


if __name__ == '__main__':
    main()
