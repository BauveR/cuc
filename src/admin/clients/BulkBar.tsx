import { useState } from 'react'
import { QUOTE_STATUSES, type QuoteStatus } from '@/content/budget-types'
import { extras, leads, ui } from '@/content/es/budget'

interface BulkBarProps {
  readonly count: number
  readonly onAssign: (extraId: string) => void
  readonly onStatus: (status: QuoteStatus) => void
  readonly onClear: () => void
}

const t = leads.bulk

/** Acciones sobre los clientes seleccionados (solo los visibles con el filtro actual). */
export function BulkBar({ count, onAssign, onStatus, onClear }: BulkBarProps) {
  const [extraId, setExtraId] = useState('')
  return (
    <section aria-label={`${count} ${t.selected}`} className="glass sticky top-4 z-10 flex flex-wrap items-end gap-4 px-6 py-4">
      <p className="serif self-center text-title">
        <span className="figure">{count}</span> {t.selected}
      </p>
      <label className="label min-w-[16rem] flex-1">
        {t.assign}
        <select value={extraId} onChange={(e) => setExtraId(e.target.value)} className="field">
          <option value="">{t.choose}</option>
          {extras.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
        </select>
      </label>
      <button
        type="button"
        className="btn"
        disabled={!extraId}
        onClick={() => {
          onAssign(extraId)
          setExtraId('')
        }}
      >
        {t.apply}
      </button>
      <label className="label">
        {t.status}
        <select value="" onChange={(e) => e.target.value && onStatus(e.target.value as QuoteStatus)} className="field">
          <option value="">{t.keep}</option>
          {QUOTE_STATUSES.map((s) => <option key={s} value={s}>{ui.quote.statuses[s]}</option>)}
        </select>
      </label>
      <button type="button" className="btn btn--link" onClick={onClear}>{t.clear}</button>
    </section>
  )
}
