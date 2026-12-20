"""Keep a bar range and the named tracks of a Guitar Pro 3-5 file.

Usage: python tools/gp_trim.py SOURCE TARGET FIRST_BAR LAST_BAR "Track 1,Track 2"
Needs PyGuitarPro (pip install pyguitarpro).
"""
import sys

import guitarpro


def main():
    source, target, first, last, names = sys.argv[1:]
    first, last = int(first), int(last)
    keep = names.split(',')
    song = guitarpro.parse(source)
    song.tracks = [t for t in song.tracks if t.name.strip() in keep]
    headers = song.measureHeaders[first - 1:last]
    for index, header in enumerate(headers):
        header.number = index + 1
        header.start = 960 + index * header.length
        header.marker = None
        header.isRepeatOpen = False
        header.repeatClose = -1
    song.measureHeaders = headers
    for number, track in enumerate(song.tracks, 1):
        track.number = number
        track.measures = track.measures[first - 1:last]
        for header, measure in zip(headers, track.measures):
            measure.header = header
    song.lyrics = guitarpro.Lyrics()
    guitarpro.write(song, target)
    check = guitarpro.parse(target)
    print([t.name.strip() for t in check.tracks], len(check.measureHeaders), 'bars')


if __name__ == '__main__':
    main()
