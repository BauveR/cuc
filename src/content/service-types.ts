/** Tipos de las secciones de oferta: Servicios, SEO y Confianza. Ver contrato en types.ts. */
import type { SectionHeading } from './types.ts'

type Text = string
type List<T> = readonly T[]

export type ServiceId = 'web' | 'seo' | 'automation' | 'ai' | 'data'

/** Servicio contratable: categoría corta, afirmación y descripción. */
export interface Service {
  readonly id: ServiceId
  /** Categoría (Web y desarrollo, SEO…). */
  readonly name: Text
  /** Qué es, en una frase. */
  readonly claim: Text
  readonly description: Text
}

/** Un punto de lo que incluye el SEO. */
export interface SeoPoint {
  readonly id: string
  readonly title: Text
  readonly description: Text
}

export interface SeoContent extends SectionHeading {
  readonly items: List<SeoPoint>
  /** Aviso honesto al pie (sin promesas de posición). */
  readonly note: Text
}

/** Compromiso de la propuesta de valor: título corto + explicación. */
export interface TrustPoint {
  readonly id: string
  readonly title: Text
  readonly description: Text
}

/** Confianza: sin entradilla, solo titular y compromisos. */
export interface TrustContent {
  readonly eyebrow: Text
  readonly title: Text
  readonly items: List<TrustPoint>
}
