import { defaultPlanId } from '../domain/catalog'
import type { BudgetState, Client } from '../domain/types'

/**
 * Edita un cliente. Un contrato aceptado no cambia de mercado (precios y moneda cerrados).
 * Si cambia el mercado, la propuesta vuelve al primer paquete de ese mercado y sin mejoras:
 * otra moneda y otros paquetes.
 */
export const updateClient = (state: BudgetState, id: string, patch: Partial<Omit<Client, 'id'>>, at: string): BudgetState => {
  const current = state.clients.find((c) => c.id === id)
  if (!current) return state
  const quote = state.quotes[id]
  const client = { ...current, ...patch, id, ...(quote?.status === 'accepted' && { market: current.market }) }
  const clients = state.clients.map((c) => (c.id === id ? client : c))
  if (!quote || client.market === current.market) return { ...state, clients }
  const reset = { ...quote, planId: defaultPlanId(client.market), lines: [], updatedAt: at }
  return { clients, quotes: { ...state.quotes, [id]: reset } }
}
