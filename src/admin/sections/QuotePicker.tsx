import { QUOTE_STATUSES, type QuoteStatus } from '@/content/budget-types'
import { markets, proposal, ui } from '@/content/es/budget'
import type { Client, Quote } from '../domain'

interface QuotePickerProps {
  readonly clients: readonly Client[]
  readonly client: Client
  readonly quote: Quote | undefined
  readonly onPick: (clientId: string) => void
  readonly onStatus: (status: QuoteStatus) => void
  readonly onPreview: () => void
}

/** Cliente activo, estado de su propuesta y acceso al documento. */
export function QuotePicker({ clients, client, quote, onPick, onStatus, onPreview }: QuotePickerProps) {
  return (
    <div className="flex flex-wrap items-end gap-4">
      <label className="label min-w-[14rem]">
        {ui.quote.client}
        <select value={client.id} onChange={(e) => onPick(e.target.value)} className="field">
          {/* El mercado a la vista: fija paquetes y moneda de la propuesta. */}
          {clients.map((c) => <option key={c.id} value={c.id}>{c.name} · {markets[c.market].name} · {markets[c.market].currency}</option>)}
        </select>
      </label>
      {quote && (
        <>
          <label className="label">
            {ui.quote.status}
            <select value={quote.status} onChange={(e) => onStatus(e.target.value as QuoteStatus)} className="field">
              {QUOTE_STATUSES.map((s) => <option key={s} value={s}>{ui.quote.statuses[s]}</option>)}
            </select>
          </label>
          <button type="button" className="btn" onClick={onPreview}>{proposal.open}</button>
        </>
      )}
    </div>
  )
}
