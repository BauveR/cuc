import type { SiteContent } from '../types.ts'

/**
 * Servicios como argumentos de valor (no catálogo): cada uno, una palabra
 * clave a gran escala + una afirmación concreta. Cifras en la afirmación
 * (2 semanas, 100 %, 0 horas, 1 agente): son lo que se recuerda.
 */
export const services: SiteContent['services'] = {
  eyebrow: 'Servicios',
  title: 'Software a tu medida, sin fricción',
  intro: 'Un método claro y un equipo que se adapta a ti. Esto es lo que nos diferencia.',
  items: [
    {
      id: 'speed',
      title: 'Velocidad',
      claim: 'Sprints de 2 semanas.',
      detail: 'Del concepto a producción en tiempo récord.',
    },
    {
      id: 'tailored',
      title: 'A tu medida',
      claim: '100 % diseñado para tu operación,',
      detail: 'no para una plantilla.',
    },
    { id: 'flexibility', title: 'Flexibilidad', claim: 'Tu equipo crece cuando tu proyecto lo pide.' },
    {
      id: 'control',
      title: 'Control',
      claim: '0 horas desperdiciadas.',
      detail: 'Pagas solo lo que se trabaja.',
    },
    { id: 'talent', title: 'Talento', claim: 'Expertos con la experiencia para llevarlo hasta el final.' },
    {
      id: 'closeness',
      title: 'Cercanía',
      claim: '1 agente dedicado.',
      detail: 'Un solo punto de contacto para todo.',
    },
    {
      id: 'scalability',
      title: 'Escalabilidad',
      claim: 'Un roadmap claro hoy.',
      detail: 'Una solución que crece mañana.',
    },
  ],
}
