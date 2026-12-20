import { useMemo, useState } from 'react'
import { leads, ui } from '@/content/es/budget'
import { SectionHead } from '../components/SectionHead'
import {
  campaignKey, campaignLabel, cityKey, emptyFilters, extraById, facet, filterClients, localDay, planAssignment, type ClientFilters,
} from '../domain'
import type { BudgetStore } from '../state/useBudgetStore'
import { BulkBar } from './BulkBar'
import { ClientFiltersBar } from './ClientFiltersBar'
import { ClientForm } from './ClientForm'
import { ClientStats } from './ClientStats'
import { ClientTable } from './ClientTable'

interface ClientsSectionProps extends BudgetStore {
  readonly onOpen: (clientId: string) => void
}

const fill = (template: string, values: Record<string, number>) =>
  template.replace(/\{(\w+)\}/g, (_, k: string) => String(values[k] ?? ''))

/** Dashboard de clientes: filtros, resumen, selección y acciones en bloque. */
export function ClientsSection({ state, dispatch, onOpen }: ClientsSectionProps) {
  const [filters, setFilters] = useState<ClientFilters>(emptyFilters)
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set())
  const [formOpen, setFormOpen] = useState(state.clients.length === 0)
  const [editingId, setEditingId] = useState<string | null>(null)
  const editing = state.clients.find((c) => c.id === editingId)
  const [message, setMessage] = useState('')
  const [now] = useState(() => new Date())

  const shown = useMemo(() => filterClients(state, filters), [state, filters])
  const all = state.clients
  const cities = facet(all, cityKey, (c) => c.city.trim())
  const campaigns = facet(all, campaignKey, (c) => campaignLabel(c.campaign))
  const picked = shown.filter((c) => selected.has(c.id)).map((c) => c.id)

  const toggle = (id: string) => setSelected((s) => (s.has(id) ? new Set([...s].filter((x) => x !== id)) : new Set(s).add(id)))
  const toggleAll = () => setSelected(picked.length === shown.length ? new Set() : new Set(shown.map((c) => c.id)))
  const assign = (extraId: string) => {
    const extra = extraById.get(extraId)
    if (!extra) return
    const plan = planAssignment(state, picked, extra, localDay(new Date()))
    dispatch({ type: 'lines/add-many', items: plan.items })
    plan.amendments.forEach(({ clientId, amendment }) => dispatch({ type: 'amendment/add', clientId, amendment }))
    setMessage(fill(leads.bulk.result, { added: plan.items.length, amended: plan.amendments.length, had: plan.had, locked: plan.locked }))
  }

  return (
    <section aria-labelledby="clients-title" className="flex flex-col gap-6">
      <SectionHead
        id="clients-title" index={4} title={ui.nav.items.clients} lead={ui.clients.lead}
        aside={
          <button type="button" className="btn" aria-expanded={formOpen} onClick={() => { setEditingId(null); setFormOpen((o) => !o) }}>
            {formOpen ? leads.closeForm : leads.newClient}
          </button>
        }
      />
      {(formOpen || editing) && (
        <ClientForm
          key={editing?.id ?? 'new'}
          cities={cities.map((f) => f.label).filter(Boolean)}
          campaigns={[...new Set(all.map((c) => c.campaign).filter(Boolean))]}
          {...(editing && { initial: editing, marketLocked: state.quotes[editing.id]?.status === 'accepted' })}
          onCancel={() => { setEditingId(null); setFormOpen(false) }}
          onSave={(client) => {
            if (!editing) return dispatch({ type: 'client/add', client })
            dispatch({ type: 'client/update', id: client.id, patch: client })
            setEditingId(null)
            setMessage(leads.edit.saved)
          }}
        />
      )}
      <ClientStats state={state} shown={shown} byCity={facet(shown, cityKey, (c) => c.city.trim())}
        bySource={facet(shown, (c) => c.source, (c) => leads.sources[c.source])}
        byCampaign={facet(shown, campaignKey, (c) => campaignLabel(c.campaign))} />
      <ClientFiltersBar value={filters} onChange={setFilters} cities={cities} campaigns={campaigns} now={now} />
      <p role="status" className="px-2 text-ink-muted empty:hidden">{message}</p>
      {picked.length > 0 && (
        <BulkBar
          count={picked.length}
          onAssign={assign}
          onStatus={(status) => {
            picked.forEach((clientId) => dispatch({ type: 'quote/set', clientId, patch: { status } }))
            setMessage(fill(leads.bulk.statusResult, { count: picked.length }))
          }}
          onClear={() => setSelected(new Set())}
        />
      )}
      <ClientTable
        state={state} clients={shown} selected={selected} onToggle={toggle} onToggleAll={toggleAll} onOpen={onOpen}
        onEdit={(id) => { setEditingId(id); window.scrollTo?.({ top: 0, behavior: 'smooth' }) }}
        onRemove={(id) => dispatch({ type: 'client/remove', id })}
      />
    </section>
  )
}
