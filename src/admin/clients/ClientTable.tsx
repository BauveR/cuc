import { leads, markets, ui } from '@/content/es/budget'
import { StatusChip } from '../components/StatusChip'
import { campaignLabel, planById, type BudgetState, type Client } from '../domain'

interface ClientTableProps {
  readonly state: BudgetState
  readonly clients: readonly Client[]
  readonly selected: ReadonlySet<string>
  readonly onToggle: (id: string) => void
  readonly onToggleAll: () => void
  readonly onOpen: (id: string) => void
  readonly onEdit: (id: string) => void
  readonly onRemove: (id: string) => void
}

const t = leads.table
const shortDate = new Intl.DateTimeFormat('es-ES', { day: '2-digit', month: 'short', year: 'numeric' })

export function ClientTable({ state, clients, selected, onToggle, onToggleAll, onOpen, onEdit, onRemove }: ClientTableProps) {
  const allOn = clients.length > 0 && clients.every((c) => selected.has(c.id))
  const cell = 'hairline border-t px-3 py-4'
  return (
    <div className="glass overflow-x-auto p-3 md:p-5">
      <table className="w-full min-w-[60rem] border-separate border-spacing-0 text-left">
        <caption className="sr-only">{t.caption}</caption>
        <thead>
          <tr className="eyebrow">
            <th scope="col" className="w-10 px-3 py-3 font-normal">
              <input type="checkbox" aria-label={t.selectAll} checked={allOn} onChange={onToggleAll} className="accent-ink" />
            </th>
            {[t.client, t.origin, t.source, t.date, t.plan, t.status].map((h) => (
              <th key={h} scope="col" className="px-3 py-3 font-normal">{h}</th>
            ))}
            <th scope="col" className="px-3 py-3 font-normal"><span className="sr-only">{t.actions}</span></th>
          </tr>
        </thead>
        <tbody>
          {clients.map((c) => {
            const quote = state.quotes[c.id]
            return (
              <tr key={c.id} className={selected.has(c.id) ? 'bg-paper/50' : undefined}>
                <td className={cell}>
                  <input type="checkbox" aria-label={`${t.select} ${c.name}`} checked={selected.has(c.id)} onChange={() => onToggle(c.id)} className="accent-ink" />
                </td>
                <th scope="row" className={`${cell} font-normal`}>
                  <span className="serif block text-title">{c.name}</span>
                  <span className="text-caption text-ink-muted">{[c.company, c.email].filter(Boolean).join(' · ')}</span>
                </th>
                <td className={cell}>
                  {c.city || <span className="text-ink-muted">{leads.filters.none}</span>}
                  <span className="block text-caption text-ink-muted">{markets[c.market].name}</span>
                </td>
                <td className={cell}>
                  <span className="chip">{leads.sources[c.source]}</span>
                  {c.campaign && <span className="block max-w-[14rem] truncate pt-1 text-caption text-ink-muted" title={c.campaign}>{campaignLabel(c.campaign)}</span>}
                </td>
                <td className={`${cell} figure whitespace-nowrap`}>{shortDate.format(new Date(c.createdAt))}</td>
                <td className={cell}>{quote && planById.get(quote.planId)?.name}</td>
                <td className={cell}>{quote && <StatusChip status={quote.status} />}</td>
                <td className={`${cell} whitespace-nowrap text-right`}>
                  <button type="button" className="btn btn--ghost" onClick={() => onOpen(c.id)}>
                    {ui.clients.open}<span className="sr-only">: {c.name}</span>
                  </button>
                  <button type="button" className="btn btn--link ml-4" onClick={() => onEdit(c.id)}>
                    {leads.edit.open}<span className="sr-only">: {c.name}</span>
                  </button>
                  <button type="button" className="btn btn--link ml-3" onClick={() => onRemove(c.id)}>
                    {ui.clients.remove}<span className="sr-only">: {c.name}</span>
                  </button>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
      {clients.length === 0 && <p className="px-3 py-10 text-ink-muted">{state.clients.length ? t.empty : ui.clients.empty}</p>}
    </div>
  )
}
