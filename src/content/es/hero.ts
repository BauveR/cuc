import type { HeroContent } from '../types.ts'
import { SECTION_IDS, anchor } from '../sections.ts'

export const hero: HeroContent = {
  // En minúsculas: la mayúscula es estilo (CSS); los lectores no la deletrean.
  eyebrow: 'Desarrollo a la medida',
  title: 'Más rápido.',
  titleAccent: 'Por diseño.',
  lead: 'Equipos ágiles que escalan contigo.',
  primaryCta: { label: 'Hablemos de tu proyecto', href: anchor(SECTION_IDS.contact) },
  secondaryCta: { label: 'Ver servicios', href: anchor(SECTION_IDS.services) },
}
