import type { SiteContent } from '../types.ts'

/** Confianza: compromisos que se pueden cumplir y comprobar (nada de promesas vagas). */
export const trust: SiteContent['trust'] = {
  eyebrow: 'Confianza',
  title: 'Nuestra propuesta de valor',
  items: [
    {
      id: 'ownership',
      title: 'La solución se queda contigo.',
      description: 'Desde el mes 13 tienes una licencia permanente.',
    },
    {
      id: 'trial',
      title: '30 días para comprobarlo.',
      description: 'Si no funciona como acordamos, puedes cancelar.',
    },
    {
      id: 'agent-limits',
      title: 'Un agente con límites.',
      description: 'Responde solo a lo que definimos juntos y pasa el resto a una persona.',
    },
    {
      id: 'data',
      title: 'Tus datos, los justos.',
      description: 'Usamos los necesarios y dejamos por escrito para qué.',
    },
  ],
}
