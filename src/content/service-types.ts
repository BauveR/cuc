/** Tipos de la oferta: Servicios, SEO, Confianza y páginas por servicio. Ver contrato en types.ts. */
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

/** Secciones de la home que una página de servicio puede reutilizar. */
export type RelatedSection = 'why' | 'seo' | 'integrations' | 'sectors'

/** Página propia de un servicio (/desarrollo-web…): su URL y lo que ve Google. */
export interface ServicePage {
  readonly id: ServiceId
  /** Ruta con barra inicial y sin barra final: /desarrollo-web. */
  readonly path: `/${string}`
  /** Título en Google (≤ 60 caracteres). */
  readonly title: Text
  /** Descripción en Google (≤ 160 caracteres). */
  readonly description: Text
  /** Secciones de la home que se muestran tras la cabecera, en orden. */
  readonly related: List<RelatedSection>
}
