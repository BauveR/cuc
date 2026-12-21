import { useState, type FormEvent } from 'react'
import { LEAD_SOURCES, MARKETS, type LeadSource, type Market } from '@/content/budget-types'
import { leads, markets, ui } from '@/content/es/budget'
import { localDay, newId, type Client } from '../domain'

const MAX = 120 // longitud máxima de cada campo de texto
const MAX_LINK = 500

interface ClientFormProps {
  readonly onSave: (client: Client) => void
  /** Cliente a editar; sin él, el formulario da de alta uno nuevo. */
  readonly initial?: Client
  /** Contrato aceptado: el mercado no se puede cambiar. */
  readonly marketLocked?: boolean
  readonly onCancel?: () => void
  /** Valores ya usados, como sugerencias (datalist) para escribir igual. */
  readonly cities: readonly string[]
  readonly campaigns: readonly string[]
}

/** Fecha elegida a mediodía local (evita saltos de día por zona horaria); hoy = ahora. */
const toCreatedAt = (day: string): string =>
  !day || day === localDay(new Date()) ? new Date().toISOString() : new Date(`${day}T12:00:00`).toISOString()

export function ClientForm({ onSave, initial, marketLocked = false, onCancel, cities, campaigns }: ClientFormProps) {
  // Sin valor por defecto: un cliente de México guardado como España heredaba paquetes y euros.
  const [market, setMarket] = useState<Market | ''>(initial?.market ?? '')
  const [source, setSource] = useState<LeadSource>(initial?.source ?? 'web')
  const editing = initial !== undefined
  const title = editing ? leads.edit.title : leads.newClient

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const text = (key: string, max = MAX) => String(data.get(key) ?? '').trim().slice(0, max)
    const name = text('name')
    if (!name || !market) return
    const day = text('createdAt')
    onSave({
      id: initial?.id ?? newId(), name, company: text('company'), email: text('email'), market,
      city: text('city'), source, campaign: text('campaign', MAX_LINK),
      // Al editar, si el día no cambia se conserva la hora original.
      createdAt: initial && day === localDay(initial.createdAt) ? initial.createdAt : toCreatedAt(day),
    })
    if (!editing) {
      form.reset()
      setMarket('')
    }
  }

  const initialValue = (name: string): string => {
    if (!initial) return ''
    if (name === 'createdAt') return localDay(initial.createdAt)
    const v = (initial as unknown as Record<string, unknown>)[name]
    return typeof v === 'string' ? v : ''
  }
  const input = (name: string, label: string, extra: Record<string, string | number> = {}) => (
    <label className="label">
      {label}
      <input name={name} maxLength={MAX} autoComplete="off" className="field" defaultValue={initialValue(name)} {...extra} />
    </label>
  )

  return (
    <form onSubmit={submit} aria-label={title} className="glass grid gap-5 p-7 md:grid-cols-2 xl:grid-cols-4">
      <h2 className="eyebrow md:col-span-2 xl:col-span-4">{editing ? `${title} · ${initial.name}` : title}</h2>
      {input('name', ui.clients.name, { required: 'required' })}
      {input('company', ui.clients.company)}
      {input('email', ui.clients.email, { type: 'email' })}
      <label className="label">
        {ui.clients.market}
        <select value={market} required disabled={marketLocked} onChange={(e) => setMarket(e.target.value as Market)} className="field">
          {!editing && <option value="" disabled>{leads.fields.marketPlaceholder}</option>}
          {MARKETS.map((id) => <option key={id} value={id}>{markets[id].name}</option>)}
        </select>
        {editing && market !== initial.market && <span className="text-accent">{leads.edit.marketWarning}</span>}
        {marketLocked && <span>{leads.edit.marketLocked}</span>}
      </label>
      {input('city', leads.fields.city, { list: 'known-cities' })}
      <label className="label">
        {leads.fields.source}
        <select value={source} onChange={(e) => setSource(e.target.value as LeadSource)} className="field">
          {LEAD_SOURCES.map((id) => <option key={id} value={id}>{leads.sources[id]}</option>)}
        </select>
      </label>
      {input('campaign', leads.fields.campaign, { list: 'known-campaigns', maxLength: MAX_LINK, placeholder: leads.fields.campaignHint })}
      {input('createdAt', leads.fields.createdAt, { type: 'date', max: localDay(new Date()), ...(editing ? {} : { defaultValue: localDay(new Date()) }) })}
      <datalist id="known-cities">{cities.map((c) => <option key={c} value={c} />)}</datalist>
      <datalist id="known-campaigns">{campaigns.map((c) => <option key={c} value={c} />)}</datalist>
      <div className="flex flex-wrap justify-end gap-4 md:col-span-2 xl:col-span-4">
        {onCancel && <button type="button" className="btn btn--ghost" onClick={onCancel}>{leads.edit.cancel}</button>}
        <button type="submit" className="btn">{editing ? leads.edit.save : ui.clients.add}</button>
      </div>
    </form>
  )
}
