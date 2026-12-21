import type { LeadSource, Market, QuoteStatus } from '@/content/budget-types'
import type { BudgetState, Client } from './types'

export type DatePreset = 'all' | 'd7' | 'd30' | 'month' | 'year'

export interface ClientFilters {
  readonly query: string
  readonly market: Market | 'all'
  /** Clave normalizada de procedencia, 'all' o NONE. */
  readonly city: string
  readonly source: LeadSource | 'all'
  /** Clave normalizada del link/campaña, 'all' o NONE. */
  readonly campaign: string
  readonly status: QuoteStatus | 'all'
  /** Días locales AAAA-MM-DD, inclusivos; '' = sin límite. */
  readonly from: string
  readonly to: string
}

/** Valor de filtro para «sin dato» (ciudad o link vacíos). */
export const NONE = '__none__'

export const emptyFilters: ClientFilters = {
  query: '', market: 'all', city: 'all', source: 'all', campaign: 'all', status: 'all', from: '', to: '',
}

// en-CA formatea como AAAA-MM-DD en la zona horaria del navegador.
const dayFormat = new Intl.DateTimeFormat('en-CA', { year: 'numeric', month: '2-digit', day: '2-digit' })
export const localDay = (date: Date | string): string => dayFormat.format(new Date(date))

export const presetRange = (preset: DatePreset, now: Date): { from: string; to: string } => {
  const to = localDay(now)
  const back = (days: number) => localDay(new Date(now.getTime() - days * 86_400_000))
  switch (preset) {
    case 'd7': return { from: back(6), to }
    case 'd30': return { from: back(29), to }
    case 'month': return { from: `${to.slice(0, 8)}01`, to }
    case 'year': return { from: `${to.slice(0, 5)}01-01`, to }
    case 'all': return { from: '', to: '' }
  }
}

const norm = (v: string): string => v.trim().toLocaleLowerCase('es')

/** Etiqueta de un link: su utm_campaign si lo tiene; si no, dominio + ruta; si no es URL, el texto. */
export const campaignLabel = (raw: string): string => {
  const value = raw.trim()
  try {
    const url = new URL(value)
    const utm = url.searchParams.get('utm_campaign')
    return utm ?? `${url.hostname.replace(/^www\./, '')}${url.pathname === '/' ? '' : url.pathname}`
  } catch {
    return value
  }
}

export const cityKey = (c: Client): string => norm(c.city) || NONE
export const campaignKey = (c: Client): string => norm(campaignLabel(c.campaign)) || NONE

export const filterClients = (state: BudgetState, f: ClientFilters): Client[] => {
  const q = norm(f.query)
  return state.clients.filter((c) => {
    const day = localDay(c.createdAt)
    return (
      (!q || [c.name, c.company, c.email].some((v) => norm(v).includes(q))) &&
      (f.market === 'all' || c.market === f.market) &&
      (f.city === 'all' || cityKey(c) === f.city) &&
      (f.source === 'all' || c.source === f.source) &&
      (f.campaign === 'all' || campaignKey(c) === f.campaign) &&
      (f.status === 'all' || state.quotes[c.id]?.status === f.status) &&
      (!f.from || day >= f.from) &&
      (!f.to || day <= f.to)
    )
  })
}

export interface Facet {
  readonly key: string
  readonly label: string
  readonly count: number
}

/** Agrupa por clave (primera grafía como etiqueta), de más a menos clientes. */
export const facet = (clients: readonly Client[], key: (c: Client) => string, label: (c: Client) => string): Facet[] => {
  const groups = new Map<string, { label: string; count: number }>()
  for (const c of clients) {
    const k = key(c)
    const g = groups.get(k)
    if (g) g.count += 1
    else groups.set(k, { label: label(c), count: 1 })
  }
  return [...groups].map(([k, g]) => ({ key: k, ...g })).sort((a, b) => b.count - a.count || a.label.localeCompare(b.label))
}
