export type NoteLength = 'whole' | 'half' | 'quarter' | 'eighth'

export const NOTE_LENGTHS: { value: NoteLength; label: string; beats: number }[] = [
  { value: 'whole', label: '全音符', beats: 4 },
  { value: 'half', label: '2分', beats: 2 },
  { value: 'quarter', label: '4分', beats: 1 },
  { value: 'eighth', label: '8分', beats: 0.5 },
]
