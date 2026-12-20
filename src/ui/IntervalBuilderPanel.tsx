import { Plus, RotateCcw, Trash2 } from 'lucide-react'
import {
  EXTRA_INTERVALS,
  FIFTHS,
  THIRDS,
  type Interval,
} from '../music/intervals'
import {
  DEGREES,
  KEYS,
  SCALES,
  getDegreeLabel,
  type KeyName,
  type RootNote,
  type ScaleName,
} from '../music/scales'

export type ExtraIntervalRow = {
  rowId: number
  intervalId: string
}

type IntervalBuilderPanelProps = {
  selectedKey: KeyName
  selectedScale: ScaleName
  selectedDegree: number
  root: RootNote
  octaveReferenceName: string
  thirdId: string | null
  fifthId: string | null
  extraRows: ExtraIntervalRow[]
  onKeyChange: (key: KeyName) => void
  onScaleChange: (scale: ScaleName) => void
  onDegreeChange: (degree: number) => void
  onThirdChange: (intervalId: string | null) => void
  onFifthChange: (intervalId: string | null) => void
  onAddExtraRow: () => void
  onUpdateExtraRow: (rowId: number, intervalId: string) => void
  onRemoveExtraRow: (rowId: number) => void
  onReset: () => void
  canReset: boolean
}

export default function IntervalBuilderPanel({
  selectedKey,
  selectedScale,
  selectedDegree,
  root,
  octaveReferenceName,
  thirdId,
  fifthId,
  extraRows,
  onKeyChange,
  onScaleChange,
  onDegreeChange,
  onThirdChange,
  onFifthChange,
  onAddExtraRow,
  onUpdateExtraRow,
  onRemoveExtraRow,
  onReset,
  canReset,
}: IntervalBuilderPanelProps) {
  const usedExtraIds = new Set(extraRows.map((row) => row.intervalId))
  const availableToAddCount = EXTRA_INTERVALS.filter((interval) => !usedExtraIds.has(interval.id)).length

  const getOptionsForRow = (currentId: string): Interval[] => {
    return EXTRA_INTERVALS.filter((interval) => interval.id === currentId || !usedExtraIds.has(interval.id))
  }

  return (
    <section className="builder-panel" aria-labelledby="builder-heading">
      <div className="panel-heading">
        <div>
          <span className="field-label">INTERVAL BUILDER</span>
          <h2 id="builder-heading">音程からコードを組む</h2>
          <p>キー・スケール・ディグリーからRootを自動計算し、音程を重ねて構成を確認します。</p>
        </div>
        <button className="reset-button" type="button" onClick={onReset} disabled={!canReset}>
          <RotateCcw size={15} /> リセット
        </button>
      </div>

      <div className="builder-grid">
        <div className="builder-controls">
          <div className="control-group">
            <label className="control-label" htmlFor="key-select">Key（キー）</label>
            <select
              id="key-select"
              className="control-select"
              value={selectedKey}
              onChange={(event) => onKeyChange(event.target.value as KeyName)}
            >
              {KEYS.map((keyItem) => (
                <option key={keyItem.name} value={keyItem.name}>{keyItem.name}</option>
              ))}
            </select>
          </div>

          <div className="control-group">
            <span className="control-label">Scale（スケール）</span>
            <div className="segment-group" role="group" aria-label="スケール選択">
              {SCALES.map((scale) => (
                <button
                  key={scale.id}
                  type="button"
                  className="segment-button"
                  aria-pressed={selectedScale === scale.id}
                  onClick={() => onScaleChange(scale.id)}
                >
                  {scale.label}
                </button>
              ))}
            </div>
          </div>

          <div className="control-group control-group-full">
            <span className="control-label">Degree（ディグリー）</span>
            <div className="segment-group segment-degrees" role="group" aria-label="ディグリー選択">
              {DEGREES.map((degreeLabel, index) => {
                const degreeNumber = index + 1
                return (
                  <button
                    key={degreeLabel}
                    type="button"
                    className="segment-button"
                    aria-pressed={selectedDegree === degreeNumber}
                    onClick={() => onDegreeChange(degreeNumber)}
                  >
                    {degreeLabel}
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        <aside className="root-summary" aria-label="自動計算されたRootとオクターブ基準音">
          <div className="root-summary-item">
            <span className="field-label">AUTO ROOT</span>
            <div className="root-value-row">
              <strong>{root.name}</strong>
              <span className="degree-badge">{selectedKey} {selectedScale === 'Major' ? 'Maj' : 'Min'} / {getDegreeLabel(selectedDegree)}</span>
            </div>
            <p className="root-help">Key・Scale・Degreeから自動計算されます。</p>
          </div>
          <div className="root-summary-divider" />
          <div className="root-summary-item">
            <span className="field-label">OCTAVE REFERENCE</span>
            <div className="root-value-row">
              <strong className="octave-ref-note">{octaveReferenceName}</strong>
              <span className="octave-ref-meta">+12半音</span>
            </div>
            <p className="root-help">Rootの1オクターブ上を基準とし、移動量は「半音数 − 12」で表示します。</p>
          </div>
        </aside>
      </div>

      <div className="interval-sections">
        <div className="control-group">
          <span className="control-label">3度（Third）</span>
          <div className="segment-group segment-wrap" role="group" aria-label="3度の選択">
            <button
              type="button"
              className="segment-button"
              aria-pressed={thirdId === null}
              onClick={() => onThirdChange(null)}
            >
              なし
            </button>
            {THIRDS.map((interval) => (
              <button
                key={interval.id}
                type="button"
                className="segment-button"
                aria-pressed={thirdId === interval.id}
                onClick={() => onThirdChange(thirdId === interval.id ? null : interval.id)}
              >
                <span>{interval.label}</span>
                <small>{interval.shortLabel}</small>
              </button>
            ))}
          </div>
        </div>

        <div className="control-group">
          <span className="control-label">5度（Fifth）</span>
          <div className="segment-group segment-wrap" role="group" aria-label="5度の選択">
            <button
              type="button"
              className="segment-button"
              aria-pressed={fifthId === null}
              onClick={() => onFifthChange(null)}
            >
              なし
            </button>
            {FIFTHS.map((interval) => (
              <button
                key={interval.id}
                type="button"
                className="segment-button"
                aria-pressed={fifthId === interval.id}
                onClick={() => onFifthChange(fifthId === interval.id ? null : interval.id)}
              >
                <span>{interval.label}</span>
                <small>{interval.shortLabel}</small>
              </button>
            ))}
          </div>
        </div>

        <div className="control-group">
          <div className="extra-header">
            <span className="control-label">追加音程（2・4・6・7・9・11・13度など）</span>
            <button
              type="button"
              className="add-interval-button"
              onClick={onAddExtraRow}
              disabled={availableToAddCount === 0}
            >
              <Plus size={14} aria-hidden="true" /> 音程を追加
            </button>
          </div>

          {extraRows.length === 0 ? (
            <p className="extra-empty">
              必要に応じて短7度・長7度・長9度・完全4度などの音程を追加できます（重複不可）。
            </p>
          ) : (
            <ul className="extra-list" aria-label="追加音程の一覧">
              {extraRows.map((row, index) => (
                <li className="extra-row" key={row.rowId}>
                  <span className="extra-index">{String(index + 1).padStart(2, '0')}</span>
                  <select
                    className="control-select extra-select"
                    aria-label={`追加音程 ${index + 1}`}
                    value={row.intervalId}
                    onChange={(event) => onUpdateExtraRow(row.rowId, event.target.value)}
                  >
                    {getOptionsForRow(row.intervalId).map((interval) => (
                      <option key={interval.id} value={interval.id}>
                        {interval.label}（{interval.shortLabel} / +{interval.semitones}半音）
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    className="extra-remove-button"
                    aria-label={`追加音程 ${index + 1} を削除`}
                    onClick={() => onRemoveExtraRow(row.rowId)}
                  >
                    <Trash2 size={15} aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  )
}
