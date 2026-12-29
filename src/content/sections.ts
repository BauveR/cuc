/**
 * IDs de ancla estables (no se traducen): enlaces y analítica no se rompen
 * al cambiar de idioma.
 */
export const SECTION_IDS = {
  main: 'contenido',
  intro: 'inicio',
  /** Cabecera de una página de servicio (en lugar de la portada). */
  service: 'servicio',
  services: 'servicios',
  why: 'por-que',
  seo: 'seo',
  integrations: 'integraciones',
  process: 'proceso',
  sectors: 'sectores',
  cases: 'casos',
  plans: 'planes',
  trust: 'confianza',
  contact: 'contacto',
} as const

export type SectionId = (typeof SECTION_IDS)[keyof typeof SECTION_IDS]

export const anchor = (id: SectionId): `#${SectionId}` => `#${id}`
