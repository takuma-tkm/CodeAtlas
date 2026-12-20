import { useState } from 'react'
import { ArrowDown, ArrowUp, ListPlus, Play, Trash2, X } from 'lucide-react'
import { getPianoNoteName } from '../music/chord-detection'
import { NOTE_LENGTHS, type NoteLength } from '../music/note-lengths'

export type StackedChord = {
  id: number
  name: string
  notes: number[]
  length: NoteLength
}

type ChordStackProps = {
  items: StackedChord[]
  canAdd: boolean
  onAdd: () => void
  onClear: () => void
  onLoad: (notes: number[]) => void
  onRemove: (id: number) => void
  onPlay: () => void
  playing: boolean
  onLengthChange: (id: number, length: NoteLength) => void
  onReorder: (fromId: number, toId: number) => void
}

export default function ChordStack({ items, canAdd, onAdd, onClear, onLoad, onRemove, onPlay, playing, onLengthChange, onReorder }: ChordStackProps) {
  const [draggedId, setDraggedId] = useState<number | null>(null)

  return (
    <section className="stack-panel" aria-labelledby="stack-heading">
      <div className="stack-header">
        <div className="stack-heading-copy">
          <span className="field-label">CHORD STACK</span>
          <h2 id="stack-heading">コードスタック</h2>
        </div>
        <div className="stack-actions">
          <button className={`stack-play-button${playing ? ' is-playing' : ''}`} type="button" onClick={onPlay} disabled={items.length === 0} aria-pressed={playing}>
            {playing ? <span className="pause-icon" aria-hidden="true" /> : <Play aria-hidden="true" data-icon="inline-start" />}
            {playing ? '再生を停止' : 'スタックを再生'}
          </button>
          <button className="stack-add-button" type="button" onClick={onAdd} disabled={!canAdd}>
            <ListPlus aria-hidden="true" data-icon="inline-start" />
            構成音を追加
          </button>
          <button className="stack-clear-button" type="button" onClick={onClear} disabled={items.length === 0}>
            <Trash2 aria-hidden="true" data-icon="inline-start" />
            すべて消去
          </button>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="stack-empty" role="status">
          <span className="stack-empty-mark" aria-hidden="true">＋</span>
          <div>
            <p>スタックはまだ空です</p>
            <span>鍵盤で2音以上選ぶと、ここに追加できます。</span>
          </div>
        </div>
      ) : (
        <ol className="stack-list" aria-label={`コードスタック、${items.length}件`}>
          {items.map((item, index) => (
            <li
              className={`stack-item${draggedId === item.id ? ' is-dragging' : ''}`}
              key={item.id}
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => {
                event.preventDefault()
                if (draggedId !== null) onReorder(draggedId, item.id)
                setDraggedId(null)
              }}
            >
              <span
                className="stack-order"
                aria-label={`順番 ${index + 1}。ドラッグして並び替え`}
                draggable
                onDragStart={(event) => {
                  event.dataTransfer.effectAllowed = 'move'
                  setDraggedId(item.id)
                }}
                onDragEnd={() => setDraggedId(null)}
              >
                {String(index + 1).padStart(2, '0')}
              </span>
              <button
                className="stack-item-main"
                type="button"
                onClick={() => onLoad(item.notes)}
                aria-label={`${item.name}（${item.notes.map(getPianoNoteName).join('、')}）を編集に戻す`}
              >
                <span className="stack-chord-name">{item.name}</span>
                <span className="stack-note-list">{item.notes.map(getPianoNoteName).join(' · ')}</span>
              </button>
              <div className="length-segment stack-item-length" role="group" aria-label={`${item.name}の音の長さ`}>
                {NOTE_LENGTHS.map((option) => (
                  <button key={option.value} type="button" aria-pressed={item.length === option.value} onClick={() => onLengthChange(item.id, option.value)}>
                    {option.label}
                  </button>
                ))}
              </div>
              <div className="stack-reorder-buttons" aria-label={`${item.name}の順番を変更`}>
                <button type="button" onClick={() => onReorder(item.id, items[index - 1]?.id ?? item.id)} disabled={index === 0} aria-label={`${item.name}を上へ移動`}>
                  <ArrowUp aria-hidden="true" />
                </button>
                <button type="button" onClick={() => onReorder(item.id, items[index + 1]?.id ?? item.id)} disabled={index === items.length - 1} aria-label={`${item.name}を下へ移動`}>
                  <ArrowDown aria-hidden="true" />
                </button>
              </div>
              <button
                className="stack-remove-button"
                type="button"
                onClick={() => onRemove(item.id)}
                aria-label={`${item.name}をスタックから削除`}
              >
                <X aria-hidden="true" />
              </button>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}
