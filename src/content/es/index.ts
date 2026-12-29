import type { SiteContent } from '../types.ts'
import { hero } from './hero.ts'
import { services } from './services.ts'
import { seo } from './seo.ts'
import { why } from './why.ts'
import { integrations } from './integrations.ts'
import { workProcess } from './process.ts'
import { sectors } from './sectors.ts'
import { cases } from './cases.ts'
import { contact } from './contact.ts'
import { cta } from './cta.ts'
import { trust } from './trust.ts'
import { plans } from './plans.ts'
import { pages } from './pages.ts'
import { footer, layout } from './layout.ts'
import { media } from './media.ts'

export const es: SiteContent = {
  meta: {
    lang: 'es',
    locale: 'es_ES',
    // ≤ 60 y ≤ 155 caracteres (content.test.ts): lo que muestra Google.
    title: 'Webs, SEO y agentes de IA en Barcelona y CDMX | CUC Hearts',
    description:
      'Creamos webs, SEO local, paneles de datos y agentes de IA para pymes de Barcelona y CDMX. Cuéntanos tu proyecto en 30 minutos, sin coste.',
    ogImageAlt: 'CUC Hearts: webs, SEO y agentes de IA para pymes en Barcelona y CDMX',
  },
  brand: {
    name: 'CUC Hearts',
    tagline: 'Webs, SEO y agentes de IA para pymes',
    location: 'Barcelona y Ciudad de México',
  },
  hero,
  services,
  seo,
  why,
  integrations,
  process: workProcess,
  sectors,
  cases,
  trust,
  plans,
  pages,
  cta,
  contact,
  layout,
  footer,
  media,
}
