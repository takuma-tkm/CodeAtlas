import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { detectChord, getPianoNoteName, NOTE_NAMES } from '../src/music/chord-detection.ts'
import { NOTE_LENGTHS } from '../src/music/note-lengths.ts'
import { CHORD_TAGS, getTags } from '../src/music/tags.ts'

describe('detectChord', () => {
  it('returns null for fewer than 2 unique pitch classes', () => {
    assert.equal(detectChord([]), null)
    assert.equal(detectChord([60]), null)
    assert.equal(detectChord([60, 72]), null)
    assert.equal(detectChord([62, 74, 86]), null)
  })

  it('detects D minor (D4, F4, A4) and D major (D4, F#4, A4)', () => {
    assert.deepEqual(detectChord([62, 65, 69]), { name: 'Dm', type: 'Minor', root: 'D' })
    assert.deepEqual(detectChord([62, 66, 69]), { name: 'D', type: 'Major', root: 'D' })
  })

  it('detects Major and Minor triads across all 12 roots', () => {
    for (let rootPitch = 0; rootPitch < 12; rootPitch += 1) {
      const rootMidi = 60 + rootPitch
      const rootName = NOTE_NAMES[rootPitch]

      assert.deepEqual(detectChord([rootMidi, rootMidi + 4, rootMidi + 7]), {
        name: rootName,
        type: 'Major',
        root: rootName,
      })

      assert.deepEqual(detectChord([rootMidi, rootMidi + 3, rootMidi + 7]), {
        name: `${rootName}m`,
        type: 'Minor',
        root: rootName,
      })
    }
  })

  it('detects inversions accurately', () => {
    assert.deepEqual(detectChord([64, 67, 72]), { name: 'C', type: 'Major', root: 'C' })
    assert.deepEqual(detectChord([67, 72, 76]), { name: 'C', type: 'Major', root: 'C' })
    assert.deepEqual(detectChord([65, 69, 74]), { name: 'Dm', type: 'Minor', root: 'D' })
  })

  it('deduplicates octave-doubled notes', () => {
    assert.deepEqual(detectChord([60, 64, 67, 72, 76]), { name: 'C', type: 'Major', root: 'C' })
    assert.deepEqual(detectChord([62, 65, 69, 74]), { name: 'Dm', type: 'Minor', root: 'D' })
  })

  it('detects extended, add, and altered chords', () => {
    assert.deepEqual(detectChord([60, 64, 67, 71, 74]), { name: 'Cmaj9', type: 'Major9', root: 'C' })
    assert.deepEqual(detectChord([62, 65, 69, 72, 76]), { name: 'Dm9', type: 'Minor9', root: 'D' })
    assert.deepEqual(detectChord([60, 64, 67, 70, 73]), { name: 'C7♭9', type: 'Dominant7Flat9', root: 'C' })
    assert.deepEqual(detectChord([60, 64, 67, 70, 75]), { name: 'C7♯9', type: 'Dominant7Sharp9', root: 'C' })
    assert.deepEqual(detectChord([60, 64, 67, 70, 74, 81]), { name: 'C13', type: 'Dominant13', root: 'C' })
    assert.deepEqual(detectChord([60, 64, 67, 71, 74, 78]), { name: 'Cmaj9♯11', type: 'Major9Sharp11', root: 'C' })
    assert.deepEqual(detectChord([60, 64, 67, 69, 74]), { name: 'C6/9', type: 'SixNine', root: 'C' })
    assert.deepEqual(detectChord([60, 64, 65, 67]), { name: 'Cadd11', type: 'Add11', root: 'C' })
    assert.deepEqual(detectChord([60, 65, 67, 70]), { name: 'C7sus4', type: 'Dominant7Sus4', root: 'C' })
  })

  it('detects 5th-omitted shell voicings in the fallback pass', () => {
    assert.deepEqual(detectChord([60, 64, 71]), { name: 'Cmaj7', type: 'Major7', root: 'C' })
    assert.deepEqual(detectChord([60, 64, 70]), { name: 'C7', type: 'Dominant7', root: 'C' })
    assert.deepEqual(detectChord([60, 63, 70]), { name: 'Cm7', type: 'Minor7', root: 'C' })
    assert.deepEqual(detectChord([60, 64, 70, 74]), { name: 'C9', type: 'Dominant9', root: 'C' })
  })

  it('returns null for unrecognized tone clusters', () => {
    assert.equal(detectChord([60, 61, 62]), null)
  })
})

describe('getPianoNoteName', () => {
  it('formats MIDI notes consistently using NOTE_NAMES', () => {
    assert.equal(getPianoNoteName(60), 'C4')
    assert.equal(getPianoNoteName(61), 'C♯4')
    assert.equal(getPianoNoteName(63), 'E♭4')
    assert.equal(getPianoNoteName(70), 'B♭4')
    assert.equal(getPianoNoteName(84), 'C6')
  })
})

describe('tags and note lengths', () => {
  it('returns tags for known chord types and empty array otherwise', () => {
    assert.ok(getTags('Major').length >= 1)
    assert.ok(getTags('Major9Sharp11').length >= 1)
    assert.deepEqual(getTags(undefined), [])
    assert.deepEqual(getTags('UnknownType'), [])
    assert.ok(Object.keys(CHORD_TAGS).length >= 42)
  })

  it('defines positive beat values for all note lengths', () => {
    assert.equal(NOTE_LENGTHS.length, 4)
    for (const option of NOTE_LENGTHS) {
      assert.ok(option.beats > 0)
    }
  })
})
