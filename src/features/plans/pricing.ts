import type { PlanKind, PlanMarket } from '@/content/site'
import { plans as budgetPlans } from '@/content/es/budget/plans'

export const PLAN_KINDS: readonly PlanKind[] = ['agent', 'basic', 'combo']
/** Cuotas del plan (budget: 12 cuotas o pago único). */
export const INSTALMENTS = 12

export interface PlanPrice {
  readonly kind: PlanKind
  readonly monthly: number
  readonly upfront: number
  readonly maintenance: number
  /** Qué incluye (de budget/plans.ts; el combo lo resume el contenido público). */
  readonly includes: readonly string[]
}

/**
 * Precios de catálogo del mercado, en orden público (agente, paquete, combo),
 * leídos de la misma fuente que el gestor de presupuestos (sin márgenes de
 * negociación: budget/plans.ts solo tiene la tarifa cerrada).
 */
export const planPrices = (market: PlanMarket): readonly PlanPrice[] =>
  PLAN_KINDS.map((kind) => {
    const plan = budgetPlans.find((p) => p.id === `${market}-${kind}`)
    if (!plan) throw new Error(`Falta el plan ${market}-${kind} en budget/plans.ts`)
    return { kind, monthly: plan.monthly, upfront: plan.upfront, maintenance: plan.maintenance, includes: plan.includes }
  })

/** Ahorro mensual del combo frente al agente y el paquete por separado. */
export const comboSaving = (prices: readonly PlanPrice[]): number => {
  const by = (k: PlanKind) => prices.find((p) => p.kind === k)?.monthly ?? 0
  return by('agent') + by('basic') - by('combo')
}

/** Punto de miles siempre (Intl es-ES no agrupa las cifras de 4 dígitos). */
const thousands = (amount: number): string => String(Math.round(amount)).replace(/\B(?=(\d{3})+(?!\d))/g, '.')

/** «1.190 €», «25.990 MXN» (como en el gestor: punto de miles y moneda detrás). */
export const money = (amount: number, currency: string): string => `${thousands(amount)} ${currency}`

/** Sustituye {clave} en un texto del contenido. */
export const fill = (text: string, values: Readonly<Record<string, string | number>>): string =>
  text.replace(/\{(\w+)\}/g, (match, key: string) => String(values[key] ?? match))

/** Mercado por defecto según la zona horaria del navegador (sin geolocalización). */
export const defaultMarket = (timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone): PlanMarket =>
  /^America\/(Mexico_City|Cancun|Merida|Monterrey|Matamoros|Chihuahua|Ciudad_Juarez|Ojinaga|Mazatlan|Bahia_Banderas|Hermosillo|Tijuana)$/.test(
    timeZone,
  )
    ? 'mx'
    : 'es'
