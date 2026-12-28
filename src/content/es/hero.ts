import type { HeroContent } from '../types.ts'
import { SECTION_IDS, anchor } from '../sections.ts'

export const hero: HeroContent = {
  // En minúsculas: la mayúscula es estilo (CSS); los lectores no la deletrean.
  eyebrow: 'IA, SEO y software · Barcelona — CDMX',
  // H1 con las búsquedas que importan (agentes de IA, SEO, pyme) y el beneficio.
  title: 'Agentes de IA y SEO',
  titleAccent: 'para que tu pyme venda más y trabaje menos.',
  lead: 'Automatizamos lo que te quita horas y te ayudamos a que te encuentren en Google. Precios cerrados con IVA y un equipo que responde.',
  primaryCta: { label: 'Pide tu diagnóstico gratis', href: anchor(SECTION_IDS.contact) },
  secondaryCta: { label: 'Ver servicios', href: anchor(SECTION_IDS.services) },
}
