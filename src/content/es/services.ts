import type { SiteContent } from '../types.ts'

/**
 * Por qué CUC Hearts: argumentos de valor (no catálogo). Cada uno, una palabra
 * clave a gran escala + una afirmación concreta. Cifras en la afirmación
 * (2 semanas, 0 horas, 1 persona): son lo que se recuerda.
 */
export const services: SiteContent['services'] = {
  eyebrow: 'Por qué CUC Hearts',
  title: 'Software a tu medida, sin fricción',
  intro: 'Un método claro y un equipo que se adapta a ti. Esto es lo que nos diferencia.',
  items: [
    {
      id: 'speed',
      title: 'Velocidad',
      claim: 'Sprints de 2 semanas.',
      detail: 'Del concepto a producción en tiempo récord.',
    },
    { id: 'flexibility', title: 'Flexibilidad', claim: 'Tu equipo crece cuando tu proyecto lo pide.' },
    {
      id: 'control',
      title: 'Control',
      claim: '0 horas desperdiciadas.',
      detail: 'Pagas solo lo que se trabaja. Precio cerrado antes de empezar. Ampliaciones puntuales y costos definidos.',
    },
    {
      id: 'talent',
      title: 'Talento',
      claim: 'Un equipo multidisciplinario con visión en el core de negocio,',
      detail: 'lo que asegura un estudio y una solución a medida.',
    },
    {
      id: 'closeness',
      title: 'Cercanía',
      claim: '1 persona dedicada.',
      detail: 'Un equipo a tu disposición.',
    },
    {
      id: 'scalability',
      title: 'Escalabilidad',
      claim: 'Un roadmap claro hoy.',
      detail: 'Una solución que crece mañana.',
    },
  ],
}
