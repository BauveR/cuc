import type { HeroContent } from '../types.ts'
import { SECTION_IDS, anchor } from '../sections.ts'

export const hero: HeroContent = {
  // En minúsculas: la mayúscula es estilo (CSS); los lectores no la deletrean.
  eyebrow: 'Desarrollo a la medida',
  title: 'Más rápido.',
  titleAccent: 'Por diseño.',
  subtitle: 'Tecnología de gran empresa adaptada a tu negocio.',
  lead: 'Webs, SEO, datos y agentes de IA para pymes de Barcelona y Ciudad de México. Equipos ágiles que escalan contigo.',
  primaryCta: { label: 'Hablemos de tu proyecto', href: anchor(SECTION_IDS.contact) },
  secondaryCta: { label: 'Ver servicios', href: anchor(SECTION_IDS.services) },
}
