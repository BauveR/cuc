import type { Extra } from '@/content/budget-types'
import { newId, newLine } from './catalog'
import type { Amendment, BudgetState, Quote, QuoteLine } from './types'

/** Perdidas: nunca. Aceptadas sin fecha de inicio: no se puede calcular el prorrateo. */
export const isLocked = (q: Quote): boolean => q.status === 'lost' || (q.status === 'accepted' && !q.startDate)

export interface Assignment {
  /** Propuestas abiertas: la mejora entra en la propuesta. */
  readonly items: ReadonlyArray<{ readonly clientId: string; readonly line: QuoteLine }>
  /** Contratos aceptados: la mejora entra como ampliación con fecha `day`. */
  readonly amendments: ReadonlyArray<{ readonly clientId: string; readonly amendment: Amendment }>
  /** Clientes que ya tenían la mejora (no se duplica). */
  readonly had: number
  readonly locked: number
}

const hasExtra = (q: Quote, extraId: string): boolean =>
  q.lines.some((l) => l.extraId === extraId) ||
  q.amendments.some((a) => a.cancelledAt === '' && a.lines.some((l) => l.extraId === extraId))

/** Qué pasaría al asignar `extra` a esos clientes: precio sugerido del mercado de cada uno. */
export const planAssignment = (state: BudgetState, clientIds: readonly string[], extra: Extra, day: string): Assignment => {
  const items: Array<{ clientId: string; line: QuoteLine }> = []
  const amendments: Array<{ clientId: string; amendment: Amendment }> = []
  let had = 0
  let locked = 0
  for (const id of clientIds) {
    const client = state.clients.find((c) => c.id === id)
    const quote = state.quotes[id]
    if (!client || !quote) continue
    const line = newLine(extra, client.market)
    if (isLocked(quote)) locked += 1
    else if (hasExtra(quote, extra.id)) had += 1
    else if (quote.status === 'accepted') {
      amendments.push({ clientId: id, amendment: { id: newId(), date: day, lines: [line], spreadOnce: false, cancelledAt: '' } })
    } else items.push({ clientId: id, line })
  }
  return { items, amendments, had, locked }
}
