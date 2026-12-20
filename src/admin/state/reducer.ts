import { prepay } from '@/content/es/budget'
import { defaultPlanId } from '../domain/catalog'
import { localDay } from '../domain/clientFilters'
import { updateClient } from './updateClient'
import type { Amendment, BudgetState, Client, Quote, QuoteLine } from '../domain/types'

type QuotePatch = Partial<Pick<Quote, 'planId' | 'payment' | 'status' | 'prepayDiscount' | 'prepayYearTwo' | 'startDate'>>
type LinePatch = Partial<Pick<QuoteLine, 'qty' | 'price' | 'recurring'>>

export type BudgetAction =
  | { readonly type: 'client/add'; readonly client: Client }
  | { readonly type: 'client/remove'; readonly id: string }
  | { readonly type: 'client/update'; readonly id: string; readonly patch: Partial<Omit<Client, 'id'>> }
  | { readonly type: 'quote/set'; readonly clientId: string; readonly patch: QuotePatch }
  | { readonly type: 'line/add'; readonly clientId: string; readonly line: QuoteLine }
  | { readonly type: 'lines/add-many'; readonly items: ReadonlyArray<{ readonly clientId: string; readonly line: QuoteLine }> }
  | { readonly type: 'line/update'; readonly clientId: string; readonly lineId: string; readonly patch: LinePatch }
  | { readonly type: 'line/remove'; readonly clientId: string; readonly lineId: string }
  | { readonly type: 'amendment/add'; readonly clientId: string; readonly amendment: Amendment }
  | { readonly type: 'amendment/cancel'; readonly clientId: string; readonly id: string; readonly day: string }
  | { readonly type: 'amendment/remove'; readonly clientId: string; readonly id: string }

/** Descuento entre 0 y el máximo permitido; NaN cuenta como 0. */
export const clampDiscount = (d: number): number =>
  Number.isFinite(d) ? Math.min(prepay.maxDiscount, Math.max(0, d)) : 0

const now = (): string => new Date().toISOString()

/** Aplica `change` a la propuesta del cliente; si no existe, no hace nada. */
const editQuote = (state: BudgetState, clientId: string, change: (q: Quote) => Partial<Quote>): BudgetState => {
  const quote = state.quotes[clientId]
  if (!quote) return state
  return { ...state, quotes: { ...state.quotes, [clientId]: { ...quote, ...change(quote), updatedAt: now() } } }
}

export const budgetReducer = (state: BudgetState, action: BudgetAction): BudgetState => {
  switch (action.type) {
    case 'client/add': {
      const { client } = action
      const quote: Quote = {
        clientId: client.id,
        planId: defaultPlanId(client.market),
        payment: 'monthly',
        status: 'draft',
        prepayDiscount: prepay.defaultDiscount,
        prepayYearTwo: false,
        lines: [],
        startDate: '',
        amendments: [],
        updatedAt: client.createdAt,
      }
      return { clients: [...state.clients, client], quotes: { ...state.quotes, [client.id]: quote } }
    }
    case 'client/update':
      return updateClient(state, action.id, action.patch, now())
    case 'client/remove': {
      const quotes = Object.fromEntries(Object.entries(state.quotes).filter(([id]) => id !== action.id))
      return { clients: state.clients.filter((c) => c.id !== action.id), quotes }
    }
    case 'quote/set': {
      const { prepayDiscount } = action.patch
      const patch = prepayDiscount === undefined ? action.patch : { ...action.patch, prepayDiscount: clampDiscount(prepayDiscount) }
      // Al aceptar, el contrato empieza hoy salvo que ya tenga fecha.
      return editQuote(state, action.clientId, (q) =>
        patch.status === 'accepted' && !q.startDate && !patch.startDate ? { ...patch, startDate: localDay(new Date()) } : patch,
      )
    }
    case 'amendment/add':
      return editQuote(state, action.clientId, (q) => ({ amendments: [...q.amendments, action.amendment] }))
    case 'amendment/cancel':
      return editQuote(state, action.clientId, (q) => ({
        amendments: q.amendments.map((a) => (a.id === action.id ? { ...a, cancelledAt: action.day } : a)),
      }))
    case 'amendment/remove': {
      return editQuote(state, action.clientId, (q) => ({ amendments: q.amendments.filter((a) => a.id !== action.id) }))
    }
    case 'line/add':
      return editQuote(state, action.clientId, (q) => ({ lines: [...q.lines, action.line] }))
    case 'lines/add-many':
      return action.items.reduce(
        (acc, { clientId, line }) => editQuote(acc, clientId, (q) => ({ lines: [...q.lines, line] })),
        state,
      )
    case 'line/update':
      return editQuote(state, action.clientId, (q) => ({
        lines: q.lines.map((l) => (l.id === action.lineId ? { ...l, ...action.patch } : l)),
      }))
    case 'line/remove':
      return editQuote(state, action.clientId, (q) => ({ lines: q.lines.filter((l) => l.id !== action.lineId) }))
  }
}
