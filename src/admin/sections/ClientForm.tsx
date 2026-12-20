import { useState, type FormEvent } from 'react'
import { MARKETS, type Market } from '@/content/budget-types'
import { markets, ui } from '@/content/es/budget'
import { newId, type Client } from '../domain'

const MAX = 120 // longitud máxima de cada campo de texto

export function ClientForm({ onAdd }: { readonly onAdd: (client: Client) => void }) {
  const [market, setMarket] = useState<Market>('es')

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const text = (key: string) => String(data.get(key) ?? '').trim().slice(0, MAX)
    const name = text('name')
    if (!name) return
    onAdd({ id: newId(), name, company: text('company'), email: text('email'), market, createdAt: new Date().toISOString() })
    form.reset()
  }

  return (
    <form onSubmit={submit} aria-labelledby="client-form-title" className="glass grid content-start gap-5 p-7">
      <h2 id="client-form-title" className="eyebrow">
        {ui.clients.form}
      </h2>
      <label className="label">
        {ui.clients.name}
        <input name="name" required maxLength={MAX} autoComplete="off" className="field" />
      </label>
      <label className="label">
        {ui.clients.company}
        <input name="company" maxLength={MAX} autoComplete="off" className="field" />
      </label>
      <label className="label">
        {ui.clients.email}
        <input name="email" type="email" maxLength={MAX} autoComplete="off" className="field" />
      </label>
      <label className="label">
        {ui.clients.market}
        <select value={market} onChange={(e) => setMarket(e.target.value as Market)} className="field">
          {MARKETS.map((id) => (
            <option key={id} value={id}>
              {markets[id].name}
            </option>
          ))}
        </select>
      </label>
      <button type="submit" className="btn mt-2">
        {ui.clients.add}
      </button>
    </form>
  )
}
