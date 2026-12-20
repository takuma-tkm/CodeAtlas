export const KEYS = [
  { name: 'C', pc: 0 }, { name: 'C♯', pc: 1 }, { name: 'D', pc: 2 }, { name: 'E♭', pc: 3 },
  { name: 'E', pc: 4 }, { name: 'F', pc: 5 }, { name: 'F♯', pc: 6 }, { name: 'G', pc: 7 },
  { name: 'A♭', pc: 8 }, { name: 'A', pc: 9 }, { name: 'B♭', pc: 10 }, { name: 'B', pc: 11 },
] as const

export type KeyName = (typeof KEYS)[number]['name']
export type ScaleName = 'Major' | 'Natural Minor'
export const SCALES: { id: ScaleName; label: string; steps: number[] }[] = [
  { id: 'Major', label: 'メジャー', steps: [0, 2, 4, 5, 7, 9, 11] },
  { id: 'Natural Minor', label: 'ナチュラルマイナー', steps: [0, 2, 3, 5, 7, 8, 10] },
]
export const DEGREES = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII']
const NOTE_NAMES = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B']

export type RootNote = { name: string; pitchClass: number; midi: number }

export function calculateRoot(key: KeyName, scaleName: ScaleName, degree: number): RootNote {
  const tonic = KEYS.find((item) => item.name === key)?.pc ?? 0
  const scale = SCALES.find((item) => item.id === scaleName) ?? SCALES[0]
  const pitchClass = (tonic + scale.steps[degree - 1]) % 12
  return { name: NOTE_NAMES[pitchClass], pitchClass, midi: 48 + pitchClass }
}

export function spellPitch(rootPitchClass: number, semitones: number): string {
  return NOTE_NAMES[(rootPitchClass + semitones) % 12]
}

export function getDegreeLabel(degree: number): string {
  return DEGREES[degree - 1] ?? DEGREES[0]
}
