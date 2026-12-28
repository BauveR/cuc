import type { SiteContent } from '../types.ts'
import { hero } from './hero.ts'
import { services } from './services.ts'
import { integrations } from './integrations.ts'
import { workProcess } from './process.ts'
import { sectors } from './sectors.ts'
import { cases } from './cases.ts'
import { contact } from './contact.ts'
import { cta } from './cta.ts'
import { footer, layout } from './layout.ts'
import { media } from './media.ts'

export const es: SiteContent = {
  meta: {
    lang: 'es',
    locale: 'es_ES',
    // ≤ 60 y ≤ 155 caracteres (content.test.ts): lo que muestra Google.
    title: 'CUC Hearts · IA, SEO y software para pymes en Barcelona',
    description:
      'Agentes de IA para WhatsApp, SEO local, datos e integraciones para pymes. Precios cerrados con IVA y diagnóstico gratis en 48–72 h.',
    ogImageAlt: 'CUC Hearts: IA, SEO y software para pymes en Barcelona y CDMX',
  },
  brand: {
    name: 'CUC Hearts',
    tagline: 'IA, SEO y software que trabajan para tu pyme',
    location: 'Barcelona',
  },
  hero,
  services,
  integrations,
  process: workProcess,
  sectors,
  cases,
  cta,
  contact,
  layout,
  footer,
  media,
}
