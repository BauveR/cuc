import type { SiteContent } from '../types.ts'

/**
 * Los cinco servicios contratables (por separado o combinados). Cada uno
 * tendrá su página (`/desarrollo-web`, `/seo-local`…) en un paso posterior.
 */
export const services: SiteContent['services'] = {
  eyebrow: 'Servicios',
  title: 'Software a tu medida, sin fricción',
  intro: 'Cinco servicios que puedes contratar por separado o combinar.',
  items: [
    {
      id: 'web',
      name: 'Web y desarrollo',
      claim: 'Webs y software a tu medida.',
      description: 'Diseñamos lo que tu operación necesita y lo ponemos en marcha en sprints de 2 semanas.',
    },
    {
      id: 'seo',
      name: 'SEO',
      claim: 'SEO local.',
      description:
        'Arreglamos lo que impide que te encuentren, cuidamos tu ficha de Google y cada mes te contamos qué ha cambiado.',
    },
    {
      id: 'automation',
      name: 'Automatización',
      claim: 'Procesos conectados.',
      description:
        'Tus herramientas se comunican entre ellas. Citas, avisos y formularios avanzan solos y tú apruebas lo importante.',
    },
    {
      id: 'ai',
      name: 'IA aplicada',
      claim: 'Un agente de IA para una tarea.',
      description: 'Un chatbot supervisado que agenda citas, prepara cotizaciones, recuerda cobros o captura facturas.',
    },
    {
      id: 'data',
      name: 'Datos y reportes',
      claim: 'Tus números en un panel.',
      description: 'Reunimos tus fuentes de datos y te enviamos los reportes sin que tengas que pedirlos.',
    },
  ],
}
