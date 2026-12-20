import { useEffect, useMemo, useRef, useState } from 'react'
import { AudioLines, RotateCcw, Volume2 } from 'lucide-react'
import { playChord, type ChordPlayback } from '../audio/playChord'
import { detectChord, getPianoNoteName } from '../music/chord-detection'
import { getTags } from '../music/tags'
import { NOTE_LENGTHS, type NoteLength } from '../music/note-lengths'
import ChordStack, { type StackedChord } from './ChordStack'
import PianoKeyboard from './PianoKeyboard'

export default function ChordWorkbench() {
  const [selectedNotes, setSelectedNotes] = useState<number[]>([])
  const [stackedChords, setStackedChords] = useState<StackedChord[]>([])
  const [playing, setPlaying] = useState(false)
  const playbackRef = useRef<ChordPlayback | null>(null)
  const playbackToken = useRef(0)
  const nextStackId = useRef(1)
  const chord = useMemo(() => detectChord(selectedNotes), [selectedNotes])
  const tags = getTags(chord?.type)

  useEffect(() => () => playbackRef.current?.stop(), [])

  const stopPlayback = () => {
    playbackToken.current += 1
    playbackRef.current?.stop()
    playbackRef.current = null
    setPlaying(false)
  }

  const getDurationMs = (length: NoteLength) => {
    const beats = NOTE_LENGTHS.find((option) => option.value === length)?.beats ?? 1
    return beats * 500
  }

  const toggleNote = (midi: number) => {
    stopPlayback()
    setSelectedNotes((current) => current.includes(midi)
      ? current.filter((note) => note !== midi)
      : [...current, midi].sort((a, b) => a - b))
  }

  const playSelection = async () => {
    if (playing) {
      stopPlayback()
      return
    }
    if (selectedNotes.length === 0) return
    const token = ++playbackToken.current
    setPlaying(true)
    try {
      const playback = await playChord(selectedNotes, () => {
        if (playbackToken.current !== token) return
        playbackRef.current = null
        setPlaying(false)
      }, getDurationMs('quarter'))
      if (playbackToken.current !== token) playback.stop()
      else playbackRef.current = playback
    } catch {
      if (playbackToken.current === token) {
        playbackRef.current = null
        setPlaying(false)
      }
    }
  }

  const playStack = async () => {
    if (playing) {
      stopPlayback()
      return
    }
    if (stackedChords.length === 0) return
    const sequence = [...stackedChords]
    const token = ++playbackToken.current
    setPlaying(true)

    const playAt = async (index: number) => {
      if (playbackToken.current !== token) return
      if (index >= sequence.length) {
        playbackRef.current = null
        setPlaying(false)
        return
      }
      const item = sequence[index]
      try {
        const playback = await playChord(item.notes, () => {
          if (playbackToken.current === token) void playAt(index + 1)
        }, getDurationMs(item.length))
        if (playbackToken.current !== token) playback.stop()
        else playbackRef.current = playback
      } catch {
        if (playbackToken.current === token) {
          playbackRef.current = null
          setPlaying(false)
        }
      }
    }

    await playAt(0)
  }

  const reset = () => {
    stopPlayback()
    setSelectedNotes([])
  }

  const addChordToStack = () => {
    if (selectedNotes.length < 2) return
    setStackedChords((current) => [
      ...current,
      {
        id: nextStackId.current++,
        name: chord?.name ?? '判定できないコード',
        notes: [...selectedNotes],
        length: 'quarter',
      },
    ])
  }

  const loadStackedChord = (notes: number[]) => {
    stopPlayback()
    setSelectedNotes([...notes])
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#top" aria-label="Chord Atlas ホーム">
          <span className="brand-mark"><AudioLines size={20} strokeWidth={1.8} /></span>
          <span>CHORD <b>ATLAS</b></span>
        </a>
      </header>

      <div className="workbench" id="top">
        <section className="intro">
          <h1>音を選んで、<br className="mobile-break" />コードを見つける。</h1>
          <p>鍵盤を押して音を重ねると、コードを判定して再生できます。</p>
        </section>

        <section className="keyboard-panel" aria-label="鍵盤で音を選ぶ">
          <div className="panel-heading">
            <div>
            </div>
            <button className="reset-button reset-top" type="button" onClick={reset} disabled={selectedNotes.length === 0}>
              <RotateCcw size={15} /> クリア
            </button>
          </div>

          <PianoKeyboard selectedNotes={selectedNotes} onToggleNote={toggleNote} />

          <div className="selection-tray" aria-live="polite">
            <div className="tray-label"><span>SELECTED NOTES</span><span>{selectedNotes.length} 音</span></div>
            {selectedNotes.length > 0 ? (
              <div className="selected-note-list">
                {selectedNotes.map((midi) => <span className="selected-note" key={midi}>{getPianoNoteName(midi)}</span>)}
              </div>
            ) : (
              <p className="selection-hint">鍵盤をクリックして音を選択してください</p>
            )}
          </div>
        </section>

        <section className="result-panel" aria-label="コードの判定結果" aria-live="polite">
          <div className="result-main">
            <div className="result-topline"><span className="result-label">CHORD DETECTION</span></div>
            {chord ? (
              <>
                <div className="chord-title-block">
                  <h2>{chord.name}</h2>
                  <p className="match-state">{chord.root} をルートにしたコード</p>
                </div>
                <div className="tag-area">
                  <div className="tag-title"><span>響きの印象</span></div>
                  {tags.length > 0 ? <div className="tag-list">{tags.map((tag) => <span className="mood-tag" key={tag}>{tag}</span>)}</div> : <p className="no-tags">鍵盤で選んだ音から判定しました</p>}
                </div>
              </>
            ) : (
              <div className="empty-result">
                <span className="result-kicker">CHORD IDENTITY</span>
                <h2>{selectedNotes.length === 0 ? '音を選んでください' : 'コードを判定中'}</h2>
                <p>{selectedNotes.length === 0 ? '鍵盤から2つ以上の音を選ぶと、コード候補を表示します。' : '選択した音の組み合わせに一致するコードが見つかりません。'}</p>
              </div>
            )}
          </div>

          <div className="result-side">
            <div className="tones-heading"><div><span className="field-label">PLAYBACK</span><h3>選択した音を聴く</h3></div></div>
            <button className={`play-button${playing ? ' is-playing' : ''}`} type="button" onClick={playSelection} disabled={selectedNotes.length === 0} aria-pressed={playing}>
              <span className="play-icon">{playing ? <span className="pause-icon" /> : <Volume2 size={20} />}</span>
              <span>{playing ? '再生を停止' : chord ? `${chord.name} を再生` : '選択した音を再生'}</span>
              <span className="play-meta">{playing ? 'PLAYING' : 'PLAY'}</span>
            </button>
          </div>
        </section>

        <ChordStack
          items={stackedChords}
          canAdd={selectedNotes.length >= 2}
          onAdd={addChordToStack}
          onClear={() => {
            if (playing) stopPlayback()
            setStackedChords([])
          }}
          onLoad={loadStackedChord}
          onPlay={playStack}
          playing={playing}
          onReorder={(fromId, toId) => setStackedChords((current) => {
            const fromIndex = current.findIndex((item) => item.id === fromId)
            const toIndex = current.findIndex((item) => item.id === toId)
            if (fromIndex < 0 || toIndex < 0 || fromIndex === toIndex) return current
            const reordered = [...current]
            const [moved] = reordered.splice(fromIndex, 1)
            reordered.splice(toIndex, 0, moved)
            return reordered
          })}
          onLengthChange={(id, length) => setStackedChords((current) => current.map((item) => item.id === id ? { ...item, length } : item))}
          onRemove={(id) => setStackedChords((current) => current.filter((item) => item.id !== id))}
        />

        <footer className="app-footer"></footer>
      </div>
    </main>
  )
}
