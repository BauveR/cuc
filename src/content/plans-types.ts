/** Planes públicos: textos para el visitante. Los importes vienen de budget/plans.ts. */
import type { SectionHeading } from './types.ts'

type Text = string

/** Planes con precio de catálogo (los tres de budget/plans.ts, sin prefijo de mercado). */
export type PlanKind = 'agent' | 'basic' | 'combo'
export type PlanMarket = 'es' | 'mx'

export interface PublicPlanCopy {
  readonly name: Text
  /** Qué es, en una frase para el público (sin jerga interna). */
  readonly summary: Text
}

export interface PlansContent extends SectionHeading {
  readonly markets: {
    readonly legend: Text
    readonly options: Readonly<Record<PlanMarket, { readonly label: Text; readonly currency: Text }>>
  }
  readonly plans: Readonly<Record<PlanKind, PublicPlanCopy>>
  /** Combo: lo que incluye en lugar de la lista larga ({agent} y {basic}: nombres). */
  readonly comboIncludes: Text
  /** Etiqueta del combo; {amount} = ahorro mensual frente a los dos por separado. */
  readonly comboBadge: Text
  readonly custom: PublicPlanCopy & { readonly price: Text; readonly includes: readonly Text[]; readonly action: Text }
  readonly labels: {
    /** Sufijo de la cuota: «/mes». */
    readonly perMonth: Text
    /** {count} cuotas · o {amount} en un pago. */
    readonly instalments: Text
    /** Desde el mes 13: {amount}/mes de mantenimiento. */
    readonly maintenance: Text
    readonly includes: Text
    readonly action: Text
  }
  /** Pie: sin IVA, etc. {vat} = IVA del mercado elegido. */
  readonly note: Readonly<Record<PlanMarket, Text>>
}
