import type { CSSProperties } from 'react'

const PITCHES = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B']
const WHITE_PITCHES = new Set([0, 2, 4, 5, 7, 9, 11])
const FIRST_MIDI = 60
const LAST_MIDI = 84

type PianoKeyboardProps = {
  selectedNotes: number[]
  onToggleNote: (midi: number) => void
}

function noteName(midi: number) {
  return `${PITCHES[midi % 12]}${Math.floor(midi / 12) - 1}`
}

export default function PianoKeyboard({ selectedNotes, onToggleNote }: PianoKeyboardProps) {
  const selected = new Set(selectedNotes)
  let whiteIndex = -1
  const keys = Array.from({ length: LAST_MIDI - FIRST_MIDI + 1 }, (_, index) => {
    const midi = FIRST_MIDI + index
    const pitchClass = midi % 12
    const isWhite = WHITE_PITCHES.has(pitchClass)
    if (isWhite) whiteIndex += 1
    return { midi, name: noteName(midi), isWhite, whiteIndex }
  })

  return (
    <div className="keyboard-scroll" tabIndex={0} aria-label="C4からC6までのピアノ鍵盤。各鍵盤を選択してコードを作成します">
      <div className="piano-keyboard" role="group" aria-label="ピアノ鍵盤 C4からC6">
        <div className="white-key-row">
          {keys.filter((key) => key.isWhite).map((key) => (
            <button
              key={key.midi}
              className={`piano-key piano-key-white${selected.has(key.midi) ? ' is-selected' : ''}`}
              type="button"
              aria-label={`${key.name}${selected.has(key.midi) ? ' 選択中' : ''}`}
              aria-pressed={selected.has(key.midi)}
              onClick={() => onToggleNote(key.midi)}
            >
              <span>{key.name}</span>
            </button>
          ))}
        </div>
        <div className="black-key-layer" aria-hidden="false">
          {keys.filter((key) => !key.isWhite).map((key) => (
            <button
              key={key.midi}
              className={`piano-key piano-key-black${selected.has(key.midi) ? ' is-selected' : ''}`}
              style={{ '--white-index': key.whiteIndex } as CSSProperties}
              type="button"
              aria-label={`${key.name}${selected.has(key.midi) ? ' 選択中' : ''}`}
              aria-pressed={selected.has(key.midi)}
              onClick={() => onToggleNote(key.midi)}
            >
              <span>{key.name}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
