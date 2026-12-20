import { useEffect, useMemo, useRef, useState } from 'react'
import { AudioLines, ListPlus, RotateCcw, Volume2 } from 'lucide-react'
import { playChord, type ChordPlayback } from '../audio/playChord'
import { detectChord, getPianoNoteName } from '../music/chord-detection'
import { getTags, getTagTone } from '../music/tags'
import { NOTE_LENGTHS, type NoteLength } from '../music/note-lengths'
import ChordStack, { type StackedChord } from './ChordStack'
import PianoKeyboard from './PianoKeyboard'

export default function ChordWorkbench() {
  const [selectedNotes, setSelectedNotes] = useState<number[]>([])
  const [stackedChords, setStackedChords] = useState<StackedChord[]>([])
  const [activeTab, setActiveTab] = useState<'keyboard' | 'stack'>('keyboard')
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
    setActiveTab('keyboard')
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#top" aria-label="Chord Atlas ホーム">
          <span className="brand-mark"><AudioLines size={20} strokeWidth={1.8} /></span>
          <span>CHORD <b>ATLAS</b></span>
        </a>
        <span className="version-badge" aria-label="バージョン 0.1">v0.1</span>
      </header>

      <div className="workbench" id="top">
        <div className="view-switch-row">
          <div className="view-segment" role="tablist" aria-label="表示切替">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'keyboard'}
              className={activeTab === 'keyboard' ? 'is-active' : undefined}
              onClick={() => setActiveTab('keyboard')}
            >
              判定
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'stack'}
              className={activeTab === 'stack' ? 'is-active' : undefined}
              onClick={() => setActiveTab('stack')}
            >
              <span>コードスタック</span>
              {stackedChords.length > 0 && <span className="tab-count">{stackedChords.length}</span>}
            </button>
          </div>
        </div>

        {activeTab === 'keyboard' ? (
          <section className="keyboard-panel" role="tabpanel" aria-label="鍵盤で音を選ぶ">
            <div className="keyboard-toolbar" aria-live="polite">
              <div className="keyboard-result">
                {chord ? (
                  <>
                    <div className="keyboard-chord-row">
                      <h2>{chord.name}</h2>
                    </div>
                    {tags.length > 0 && (
                      <div className="tag-list keyboard-tags">
                        {tags.map((tag) => <span className={`mood-tag mood-tag--${getTagTone(tag)}`} key={tag}>{tag}</span>)}
                      </div>
                    )}
                  </>
                ) : (
                  <div className="keyboard-empty-result">
                    <h2>{selectedNotes.length === 0 ? '音を選んでください' : selectedNotes.length === 1 ? 'もう1音以上選んでください' : '該当するコードがありません'}</h2>
                    <p>{selectedNotes.length === 0 ? '鍵盤から2つ以上の音を選ぶと、コード候補を表示します。' : selectedNotes.length === 1 ? 'コードの判定には2つ以上の音が必要です。' : '選択した音の組み合わせに一致するコードが見つかりません。'}</p>
                  </div>
                )}
              </div>

              <div className="keyboard-controls">
                <button className={`play-button${playing ? ' is-playing' : ''}`} type="button" onClick={playSelection} disabled={selectedNotes.length === 0} aria-pressed={playing}>
                  <span className="play-icon">{playing ? <span className="pause-icon" /> : <Volume2 size={18} />}</span>
                  <span>{playing ? '再生を停止' : chord ? `${chord.name} を再生` : '選択した音を再生'}</span>
                </button>
                <button className="stack-add-button toolbar-add-button" type="button" onClick={addChordToStack} disabled={selectedNotes.length < 2}>
                  <ListPlus size={16} aria-hidden="true" />
                  <span>構成音をスタック</span>
                </button>
                <button className="reset-button" type="button" onClick={reset} disabled={selectedNotes.length === 0}>
                  <RotateCcw size={15} /> クリア
                </button>
              </div>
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
        ) : (
          <ChordStack
            items={stackedChords}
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
        )}

        <footer className="app-footer"></footer>
      </div>
    </main>
  )
}
