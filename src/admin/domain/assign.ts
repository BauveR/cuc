import type { Extra, QuoteStatus } from '@/content/budget-types'
import { newLine } from './catalog'
import type { BudgetState, QuoteLine } from './types'

/** Una propuesta aceptada o perdida no se toca en bloque: cambiaría un precio cerrado. */
export const LOCKED: ReadonlySet<QuoteStatus> = new Set(['accepted', 'lost'])

export interface Assignment {
  readonly items: ReadonlyArray<{ readonly clientId: string; readonly line: QuoteLine }>
  /** Clientes que ya tenían la mejora (no se duplica). */
  readonly had: number
  readonly locked: number
}

/** Qué pasaría al asignar `extra` a esos clientes: precio sugerido del mercado de cada uno. */
export const planAssignment = (state: BudgetState, clientIds: readonly string[], extra: Extra): Assignment => {
  const items: Array<{ clientId: string; line: QuoteLine }> = []
  let had = 0
  let locked = 0
  for (const id of clientIds) {
    const client = state.clients.find((c) => c.id === id)
    const quote = state.quotes[id]
    if (!client || !quote) continue
    if (LOCKED.has(quote.status)) locked += 1
    else if (quote.lines.some((l) => l.extraId === extra.id)) had += 1
    else items.push({ clientId: id, line: newLine(extra, client.market) })
  }
  return { items, had, locked }
}
