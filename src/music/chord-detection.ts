export type ChordGuess = { name: string; type: string; root: string } | null

type ChordDefinition = {
  suffix: string
  type: string
  intervals: number[]
  allowOmitted?: boolean
}

export const NOTE_NAMES = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'] as const

const CHORD_TYPES: ChordDefinition[] = [
  // 6-note extended / tension chords
  { suffix: 'maj13', type: 'Major13', intervals: [0, 4, 7, 11, 2, 9] },
  { suffix: 'm13', type: 'Minor13', intervals: [0, 3, 7, 10, 2, 9] },
  { suffix: '13', type: 'Dominant13', intervals: [0, 4, 7, 10, 2, 9] },
  { suffix: '13♭9', type: 'Dominant13Flat9', intervals: [0, 4, 7, 10, 1, 9] },
  { suffix: 'maj9♯11', type: 'Major9Sharp11', intervals: [0, 4, 7, 11, 2, 6] },
  { suffix: '9♯11', type: 'Dominant9Sharp11', intervals: [0, 4, 7, 10, 2, 6] },
  { suffix: 'm11', type: 'Minor11', intervals: [0, 3, 7, 10, 2, 5] },
  { suffix: '11', type: 'Dominant11', intervals: [0, 4, 7, 10, 2, 5] },

  // 5-note extended / altered / 6/9 chords
  { suffix: 'maj9', type: 'Major9', intervals: [0, 4, 7, 11, 2] },
  { suffix: 'mMaj9', type: 'MinorMajor9', intervals: [0, 3, 7, 11, 2] },
  { suffix: 'm9', type: 'Minor9', intervals: [0, 3, 7, 10, 2] },
  { suffix: '9', type: 'Dominant9', intervals: [0, 4, 7, 10, 2] },
  { suffix: '9sus4', type: 'Suspended9', intervals: [0, 5, 7, 10, 2] },
  { suffix: '7♭9', type: 'Dominant7Flat9', intervals: [0, 4, 7, 10, 1] },
  { suffix: '7♯9', type: 'Dominant7Sharp9', intervals: [0, 4, 7, 10, 3] },
  { suffix: 'maj7♯11', type: 'Major7Sharp11', intervals: [0, 4, 7, 11, 6] },
  { suffix: '7♯11', type: 'Dominant7Sharp11', intervals: [0, 4, 7, 10, 6] },
  { suffix: '6/9', type: 'SixNine', intervals: [0, 4, 7, 9, 2] },
  { suffix: 'm6/9', type: 'MinorSixNine', intervals: [0, 3, 7, 9, 2] },
  { suffix: 'maj13', type: 'Major13', intervals: [0, 4, 7, 11, 9] },
  { suffix: 'm13', type: 'Minor13', intervals: [0, 3, 7, 10, 9] },
  { suffix: '13', type: 'Dominant13', intervals: [0, 4, 7, 10, 9] },
  { suffix: 'm11', type: 'Minor11', intervals: [0, 3, 7, 10, 5] },
  { suffix: '11', type: 'Dominant11', intervals: [0, 4, 7, 10, 5] },

  // 4-note 7th, 6th, add chords
  { suffix: 'maj7', type: 'Major7', intervals: [0, 4, 7, 11] },
  { suffix: 'maj7♯5', type: 'AugmentedMajor7', intervals: [0, 4, 8, 11] },
  { suffix: 'mMaj7', type: 'MinorMajor7', intervals: [0, 3, 7, 11] },
  { suffix: 'm7♭5', type: 'HalfDiminished7', intervals: [0, 3, 6, 10] },
  { suffix: 'dim7', type: 'Diminished7', intervals: [0, 3, 6, 9] },
  { suffix: '7sus4', type: 'Dominant7Sus4', intervals: [0, 5, 7, 10] },
  { suffix: '7♯5', type: 'Augmented7', intervals: [0, 4, 8, 10] },
  { suffix: '7♭5', type: 'Dominant7Flat5', intervals: [0, 4, 6, 10] },
  { suffix: 'm7', type: 'Minor7', intervals: [0, 3, 7, 10] },
  { suffix: '7', type: 'Dominant7', intervals: [0, 4, 7, 10] },
  { suffix: '6', type: 'Major6', intervals: [0, 4, 7, 9] },
  { suffix: 'm6', type: 'Minor6', intervals: [0, 3, 7, 9] },
  { suffix: 'add9', type: 'Add9', intervals: [0, 2, 4, 7] },
  { suffix: 'madd9', type: 'MinorAdd9', intervals: [0, 2, 3, 7] },
  { suffix: 'add11', type: 'Add11', intervals: [0, 4, 5, 7] },
  { suffix: 'madd11', type: 'MinorAdd11', intervals: [0, 3, 5, 7] },

  // Triads & dyad
  { suffix: 'sus4', type: 'Suspended4', intervals: [0, 5, 7] },
  { suffix: 'sus2', type: 'Suspended2', intervals: [0, 2, 7] },
  { suffix: 'aug', type: 'Augmented', intervals: [0, 4, 8] },
  { suffix: 'dim', type: 'Diminished', intervals: [0, 3, 6] },
  { suffix: 'm', type: 'Minor', intervals: [0, 3, 7] },
  { suffix: '', type: 'Major', intervals: [0, 4, 7] },
  { suffix: '5', type: 'Power', intervals: [0, 7] },

  // 5th-omitted (and 9th-omitted for 13th) shell / voicing patterns
  { suffix: 'maj13', type: 'Major13', intervals: [0, 4, 11, 2, 9], allowOmitted: true },
  { suffix: 'm13', type: 'Minor13', intervals: [0, 3, 10, 2, 9], allowOmitted: true },
  { suffix: '13', type: 'Dominant13', intervals: [0, 4, 10, 2, 9], allowOmitted: true },
  { suffix: '13♭9', type: 'Dominant13Flat9', intervals: [0, 4, 10, 1, 9], allowOmitted: true },
  { suffix: 'maj9♯11', type: 'Major9Sharp11', intervals: [0, 4, 11, 2, 6], allowOmitted: true },
  { suffix: '9♯11', type: 'Dominant9Sharp11', intervals: [0, 4, 10, 2, 6], allowOmitted: true },
  { suffix: 'm11', type: 'Minor11', intervals: [0, 3, 10, 2, 5], allowOmitted: true },
  { suffix: '11', type: 'Dominant11', intervals: [0, 4, 10, 2, 5], allowOmitted: true },
  { suffix: 'maj13', type: 'Major13', intervals: [0, 4, 11, 9], allowOmitted: true },
  { suffix: 'm13', type: 'Minor13', intervals: [0, 3, 10, 9], allowOmitted: true },
  { suffix: '13', type: 'Dominant13', intervals: [0, 4, 10, 9], allowOmitted: true },
  { suffix: 'maj9', type: 'Major9', intervals: [0, 4, 11, 2], allowOmitted: true },
  { suffix: 'mMaj9', type: 'MinorMajor9', intervals: [0, 3, 11, 2], allowOmitted: true },
  { suffix: 'm9', type: 'Minor9', intervals: [0, 3, 10, 2], allowOmitted: true },
  { suffix: '9', type: 'Dominant9', intervals: [0, 4, 10, 2], allowOmitted: true },
  { suffix: '9sus4', type: 'Suspended9', intervals: [0, 5, 10, 2], allowOmitted: true },
  { suffix: '7♭9', type: 'Dominant7Flat9', intervals: [0, 4, 10, 1], allowOmitted: true },
  { suffix: '7♯9', type: 'Dominant7Sharp9', intervals: [0, 4, 10, 3], allowOmitted: true },
  { suffix: 'maj7♯11', type: 'Major7Sharp11', intervals: [0, 4, 11, 6], allowOmitted: true },
  { suffix: '7♯11', type: 'Dominant7Sharp11', intervals: [0, 4, 10, 6], allowOmitted: true },
  { suffix: '6/9', type: 'SixNine', intervals: [0, 4, 9, 2], allowOmitted: true },
  { suffix: 'm6/9', type: 'MinorSixNine', intervals: [0, 3, 9, 2], allowOmitted: true },
  { suffix: 'm11', type: 'Minor11', intervals: [0, 3, 10, 5], allowOmitted: true },
  { suffix: 'maj7', type: 'Major7', intervals: [0, 4, 11], allowOmitted: true },
  { suffix: 'mMaj7', type: 'MinorMajor7', intervals: [0, 3, 11], allowOmitted: true },
  { suffix: '7sus4', type: 'Dominant7Sus4', intervals: [0, 5, 10], allowOmitted: true },
  { suffix: 'm7', type: 'Minor7', intervals: [0, 3, 10], allowOmitted: true },
  { suffix: '7', type: 'Dominant7', intervals: [0, 4, 10], allowOmitted: true },
]

function signature(intervals: number[]) {
  return [...new Set(intervals.map((interval) => interval % 12))].sort((a, b) => a - b).join(',')
}

const EXACT_CHORD_TYPES = CHORD_TYPES.filter((chordType) => !chordType.allowOmitted)
const OMITTED_CHORD_TYPES = CHORD_TYPES.filter((chordType) => chordType.allowOmitted)

function findMatch(
  bassFirstRoots: number[],
  pitchClasses: number[],
  candidates: ChordDefinition[],
): ChordGuess {
  for (const rootPitch of bassFirstRoots) {
    const relativeSignature = signature(pitchClasses.map((pc) => (pc - rootPitch + 12) % 12))
    for (const chordType of candidates) {
      if (signature(chordType.intervals) === relativeSignature && chordType.intervals.length === pitchClasses.length) {
        const root = NOTE_NAMES[rootPitch]
        return { name: `${root}${chordType.suffix}`, type: chordType.type, root }
      }
    }
  }
  return null
}

export function detectChord(midiNotes: number[]): ChordGuess {
  const toPitchClass = (midi: number) => ((midi % 12) + 12) % 12
  const pitchClasses = [...new Set(midiNotes.map(toPitchClass))]
  if (pitchClasses.length < 2) return null
  const bassFirstRoots = [...new Set(midiNotes.slice().sort((a, b) => a - b).map(toPitchClass))]

  return findMatch(bassFirstRoots, pitchClasses, EXACT_CHORD_TYPES)
    ?? findMatch(bassFirstRoots, pitchClasses, OMITTED_CHORD_TYPES)
}

export function getPianoNoteName(midi: number) {
  const pitchClass = ((midi % 12) + 12) % 12
  return `${NOTE_NAMES[pitchClass]}${Math.floor(midi / 12) - 1}`
}
