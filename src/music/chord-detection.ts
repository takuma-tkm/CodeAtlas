export type ChordGuess = { name: string; type: string; root: string } | null

const NOTE_NAMES = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B']
const CHORD_TYPES = [
  { suffix: 'maj7', type: 'Major7', intervals: [0, 4, 7, 11] },
  { suffix: 'mMaj7', type: 'MinorMajor7', intervals: [0, 3, 7, 11] },
  { suffix: 'm7♭5', type: 'HalfDiminished7', intervals: [0, 3, 6, 10] },
  { suffix: 'dim7', type: 'Diminished7', intervals: [0, 3, 6, 9] },
  { suffix: '9', type: 'Dominant9', intervals: [0, 4, 7, 10, 2] },
  { suffix: 'm7', type: 'Minor7', intervals: [0, 3, 7, 10] },
  { suffix: '7', type: 'Dominant7', intervals: [0, 4, 7, 10] },
  { suffix: '6', type: 'Major6', intervals: [0, 4, 7, 9] },
  { suffix: 'm6', type: 'Minor6', intervals: [0, 3, 7, 9] },
  { suffix: 'add9', type: 'Add9', intervals: [0, 2, 4, 7] },
  { suffix: 'sus4', type: 'Suspended4', intervals: [0, 5, 7] },
  { suffix: 'sus2', type: 'Suspended2', intervals: [0, 2, 7] },
  { suffix: 'aug', type: 'Augmented', intervals: [0, 4, 8] },
  { suffix: 'dim', type: 'Diminished', intervals: [0, 3, 6] },
  { suffix: 'm', type: 'Minor', intervals: [0, 3, 7] },
  { suffix: '', type: 'Major', intervals: [0, 4, 7] },
  { suffix: '5', type: 'Power', intervals: [0, 7] },
]

function signature(intervals: number[]) {
  return [...new Set(intervals.map((interval) => interval % 12))].sort((a, b) => a - b).join(',')
}

export function detectChord(midiNotes: number[]): ChordGuess {
  const pitchClasses = [...new Set(midiNotes.map((midi) => midi % 12))]
  if (pitchClasses.length < 2) return null
  const selectedSignature = signature(pitchClasses)
  const bassFirstRoots = [...new Set(midiNotes.slice().sort((a, b) => a - b).map((midi) => midi % 12))]

  for (const rootPitch of bassFirstRoots) {
    for (const chordType of CHORD_TYPES) {
      if (signature(chordType.intervals) === selectedSignature && chordType.intervals.length === pitchClasses.length) {
        const root = NOTE_NAMES[rootPitch]
        return { name: `${root}${chordType.suffix}`, type: chordType.type, root }
      }
    }
  }

  return null
}

export function getPianoNoteName(midi: number) {
  return `${NOTE_NAMES[midi % 12]}${Math.floor(midi / 12) - 1}`
}
