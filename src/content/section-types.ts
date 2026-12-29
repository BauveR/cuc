/** Tipos de contenido por sección de la home. Ver contrato en types.ts. */
import type { Link, SectionHeading } from './types.ts'

type Text = string
type List<T> = readonly T[]

export interface HeroContent {
  readonly eyebrow: Text
  /** Primera frase del titular (tinta). */
  readonly title: Text
  /** Remate del titular en segunda línea (tono atenuado). */
  readonly titleAccent: Text
  /** Frase bajo el titular: qué ofrecemos, en una línea. */
  readonly subtitle: Text
  readonly lead: Text
  readonly primaryCta: Link
  readonly secondaryCta: Link
}

export type HighlightId =
  | 'speed'
  | 'flexibility'
  | 'control'
  | 'talent'
  | 'closeness'
  | 'scalability'

/** Argumento de valor: palabra clave + afirmación (+ matiz opcional). */
export interface Highlight {
  readonly id: HighlightId
  /** Una o dos palabras; se muestran a gran escala en mayúsculas (CSS). */
  readonly title: Text
  readonly claim: Text
  readonly detail?: Text
}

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

export interface IntegrationGroup {
  readonly id: string
  readonly category: Text
  /** Herramientas habituales del mercado. No implica partnership oficial. */
  readonly tools: List<Text>
}

export interface ProcessStep {
  readonly title: Text
  readonly description: Text
}

export interface Sector {
  readonly id: string
  readonly name: Text
  readonly description: Text
}

/** Nombre visible de cada ciudad (pie de su foto en Sectores). */
export interface SectorCities {
  readonly barcelona: Text
  readonly cdmx: Text
}

export interface CaseStudy {
  readonly id: string
  readonly sector: Text
  readonly title: Text
  readonly challenge: Text
  readonly solution: Text
  readonly outcome: Text
  /** true = ejemplo ilustrativo, no un cliente real. Debe mostrarse como tal. */
  readonly illustrative: boolean
}

export interface CaseLabels {
  readonly illustrative: Text
  readonly challenge: Text
  readonly solution: Text
  readonly outcome: Text
}

export interface CtaContent extends SectionHeading {
  readonly action: Link
}

export interface ContactContent extends SectionHeading {
  readonly email: string
  readonly location: Text
  readonly hours: Text
  readonly cta: Link
}
