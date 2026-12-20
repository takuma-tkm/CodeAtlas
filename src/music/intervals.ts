export type IntervalQuality = 'perfect' | 'minor' | 'major' | 'diminished' | 'augmented'

export type Interval = {
  id: string
  degree: number
  quality: IntervalQuality | 'root'
  semitones: number
  label: string
  shortLabel: string
}

export const ROOT_INTERVAL: Interval = {
  id: 'root', degree: 1, quality: 'root', semitones: 0, label: 'Root', shortLabel: 'R',
}

export const INTERVALS: Interval[] = [
  { id: 'm2', degree: 2, quality: 'minor', semitones: 1, label: '短2度', shortLabel: '♭2' },
  { id: 'M2', degree: 2, quality: 'major', semitones: 2, label: '長2度', shortLabel: '2' },
  { id: 'd3', degree: 3, quality: 'diminished', semitones: 2, label: '減3度', shortLabel: '♭3' },
  { id: 'm3', degree: 3, quality: 'minor', semitones: 3, label: '短3度', shortLabel: '♭3' },
  { id: 'M3', degree: 3, quality: 'major', semitones: 4, label: '長3度', shortLabel: '3' },
  { id: 'A3', degree: 3, quality: 'augmented', semitones: 5, label: '増3度', shortLabel: '♯3' },
  { id: 'P4', degree: 4, quality: 'perfect', semitones: 5, label: '完全4度', shortLabel: '4' },
  { id: 'A4', degree: 4, quality: 'augmented', semitones: 6, label: '増4度', shortLabel: '♯4' },
  { id: 'd5', degree: 5, quality: 'diminished', semitones: 6, label: '減5度', shortLabel: '♭5' },
  { id: 'P5', degree: 5, quality: 'perfect', semitones: 7, label: '完全5度', shortLabel: '5' },
  { id: 'A5', degree: 5, quality: 'augmented', semitones: 8, label: '増5度', shortLabel: '♯5' },
  { id: 'm6', degree: 6, quality: 'minor', semitones: 8, label: '短6度', shortLabel: '♭6' },
  { id: 'M6', degree: 6, quality: 'major', semitones: 9, label: '長6度', shortLabel: '6' },
  { id: 'd7', degree: 7, quality: 'diminished', semitones: 9, label: '減7度', shortLabel: '♭♭7' },
  { id: 'm7', degree: 7, quality: 'minor', semitones: 10, label: '短7度', shortLabel: '♭7' },
  { id: 'M7', degree: 7, quality: 'major', semitones: 11, label: '長7度', shortLabel: '7' },
  { id: 'm9', degree: 9, quality: 'minor', semitones: 13, label: '短9度', shortLabel: '♭9' },
  { id: 'M9', degree: 9, quality: 'major', semitones: 14, label: '長9度', shortLabel: '9' },
  { id: 'A9', degree: 9, quality: 'augmented', semitones: 15, label: '増9度', shortLabel: '♯9' },
  { id: 'P11', degree: 11, quality: 'perfect', semitones: 17, label: '完全11度', shortLabel: '11' },
  { id: 'A11', degree: 11, quality: 'augmented', semitones: 18, label: '増11度', shortLabel: '♯11' },
  { id: 'm13', degree: 13, quality: 'minor', semitones: 20, label: '短13度', shortLabel: '♭13' },
  { id: 'M13', degree: 13, quality: 'major', semitones: 21, label: '長13度', shortLabel: '13' },
]

export const THIRDS = INTERVALS.filter((interval) => interval.degree === 3)
export const FIFTHS = INTERVALS.filter((interval) => interval.degree === 5)
export const EXTRA_INTERVALS = INTERVALS

export function getInterval(id: string): Interval | undefined {
  return INTERVALS.find((interval) => interval.id === id)
}
