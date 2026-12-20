import { useState, type FormEvent } from 'react'
import { LEAD_SOURCES, MARKETS, type LeadSource, type Market } from '@/content/budget-types'
import { leads, markets, ui } from '@/content/es/budget'
import { localDay, newId, type Client } from '../domain'

const MAX = 120 // longitud máxima de cada campo de texto
const MAX_LINK = 500

interface ClientFormProps {
  readonly onAdd: (client: Client) => void
  /** Valores ya usados, como sugerencias (datalist) para escribir igual. */
  readonly cities: readonly string[]
  readonly campaigns: readonly string[]
}

/** Fecha elegida a mediodía local (evita saltos de día por zona horaria); hoy = ahora. */
const toCreatedAt = (day: string): string =>
  !day || day === localDay(new Date()) ? new Date().toISOString() : new Date(`${day}T12:00:00`).toISOString()

export function ClientForm({ onAdd, cities, campaigns }: ClientFormProps) {
  const [market, setMarket] = useState<Market>('es')
  const [source, setSource] = useState<LeadSource>('web')

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const text = (key: string, max = MAX) => String(data.get(key) ?? '').trim().slice(0, max)
    const name = text('name')
    if (!name) return
    onAdd({
      id: newId(), name, company: text('company'), email: text('email'), market,
      city: text('city'), source, campaign: text('campaign', MAX_LINK), createdAt: toCreatedAt(text('createdAt')),
    })
    form.reset()
  }

  const input = (name: string, label: string, extra: Record<string, string | number> = {}) => (
    <label className="label">
      {label}
      <input name={name} maxLength={MAX} autoComplete="off" className="field" {...extra} />
    </label>
  )

  return (
    <form onSubmit={submit} aria-labelledby="client-form-title" className="glass grid gap-5 p-7 md:grid-cols-2 xl:grid-cols-4">
      <h2 id="client-form-title" className="eyebrow md:col-span-2 xl:col-span-4">{leads.newClient}</h2>
      {input('name', ui.clients.name, { required: 'required' })}
      {input('company', ui.clients.company)}
      {input('email', ui.clients.email, { type: 'email' })}
      <label className="label">
        {ui.clients.market}
        <select value={market} onChange={(e) => setMarket(e.target.value as Market)} className="field">
          {MARKETS.map((id) => <option key={id} value={id}>{markets[id].name}</option>)}
        </select>
      </label>
      {input('city', leads.fields.city, { list: 'known-cities' })}
      <label className="label">
        {leads.fields.source}
        <select value={source} onChange={(e) => setSource(e.target.value as LeadSource)} className="field">
          {LEAD_SOURCES.map((id) => <option key={id} value={id}>{leads.sources[id]}</option>)}
        </select>
      </label>
      {input('campaign', leads.fields.campaign, { list: 'known-campaigns', maxLength: MAX_LINK, placeholder: leads.fields.campaignHint })}
      {input('createdAt', leads.fields.createdAt, { type: 'date', defaultValue: localDay(new Date()), max: localDay(new Date()) })}
      <datalist id="known-cities">{cities.map((c) => <option key={c} value={c} />)}</datalist>
      <datalist id="known-campaigns">{campaigns.map((c) => <option key={c} value={c} />)}</datalist>
      <button type="submit" className="btn md:col-span-2 xl:col-span-4 xl:justify-self-end">{ui.clients.add}</button>
    </form>
  )
}
