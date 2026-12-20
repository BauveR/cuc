import { LEAD_SOURCES, MARKETS, type LeadSource, type Market } from '@/content/budget-types'
import { prepay } from '@/content/es/budget'
import type { Amendment, BudgetState, Client, Quote } from '../domain/types'
import { clampDiscount } from './reducer'

/** Solo en este navegador (localStorage, mismo origen). Sin servidor ni datos sensibles. */
export const STORAGE_KEY = 'cuc.budget.v1'

export const emptyState = (): BudgetState => ({ clients: [], quotes: {} })

type Loose = Record<string, unknown>
const isObject = (v: unknown): v is Loose => typeof v === 'object' && v !== null && !Array.isArray(v)
const isString = (v: unknown): v is string => typeof v === 'string'

const isClient = (v: unknown): v is Client =>
  isObject(v) && isString(v['id']) && isString(v['name']) && MARKETS.includes(v['market'] as Market)

const isQuote = (v: unknown): v is Quote =>
  isObject(v) && isString(v['clientId']) && isString(v['planId']) && Array.isArray(v['lines'])

/** Clientes guardados antes de registrar la procedencia: campos vacíos y fuente «otro». */
const withLeadDefaults = (c: Client): Client => {
  const text = (v: unknown) => (typeof v === 'string' ? v : '')
  return {
    ...c,
    company: text(c.company),
    email: text(c.email),
    city: text(c.city),
    campaign: text(c.campaign),
    source: LEAD_SOURCES.includes(c.source as LeadSource) ? c.source : 'other',
    createdAt: text(c.createdAt) || new Date(0).toISOString(),
  }
}

const DAY = /^\d{4}-\d{2}-\d{2}$/
const isAmendment = (v: unknown): v is Amendment =>
  isObject(v) && isString(v['id']) && isString(v['date']) && DAY.test(v['date']) && Array.isArray(v['lines']) &&
  typeof v['spreadOnce'] === 'boolean' && isString(v['cancelledAt'])

/** Propuestas guardadas antes del pago adelantado: se completan con los valores por defecto. */
const withPrepayDefaults = (q: Quote): Quote => ({
  ...q,
  prepayDiscount: typeof q.prepayDiscount === 'number' ? clampDiscount(q.prepayDiscount) : prepay.defaultDiscount,
  prepayYearTwo: q.prepayYearTwo === true,
  startDate: typeof q.startDate === 'string' && DAY.test(q.startDate) ? q.startDate : '',
  amendments: Array.isArray(q.amendments) ? q.amendments.filter(isAmendment) : [],
})

/** Lo guardado es entrada no confiable: se valida y se descarta lo que no encaje. */
export const parseState = (raw: string | null): BudgetState => {
  if (!raw) return emptyState()
  try {
    const data: unknown = JSON.parse(raw)
    if (!isObject(data) || !Array.isArray(data['clients']) || !isObject(data['quotes'])) return emptyState()
    const clients = data['clients'].filter(isClient).map(withLeadDefaults)
    const ids = new Set(clients.map((c) => c.id))
    const quotes = Object.fromEntries(
      Object.entries(data['quotes'])
        .filter((entry): entry is [string, Quote] => ids.has(entry[0]) && isQuote(entry[1]))
        .map(([id, q]) => [id, withPrepayDefaults(q)]),
    )
    return { clients, quotes }
  } catch {
    return emptyState()
  }
}

export const loadState = (storage: Storage | undefined = globalThis.localStorage): BudgetState => {
  try {
    return parseState(storage?.getItem(STORAGE_KEY) ?? null)
  } catch {
    return emptyState() // almacenamiento bloqueado (modo privado, políticas)
  }
}

export const saveState = (state: BudgetState, storage: Storage | undefined = globalThis.localStorage): void => {
  try {
    storage?.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Cuota llena o bloqueado: la sesión sigue funcionando en memoria.
  }
}
