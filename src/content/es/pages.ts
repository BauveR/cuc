import type { SiteContent } from '../types.ts'

/**
 * Una página por servicio. Título y descripción para Google del documento de
 * textos; el contenido reutiliza el de la home (cabecera con el servicio, las
 * secciones de `related`, Proceso, Confianza y el cierre).
 */
export const pages: SiteContent['pages'] = [
  {
    id: 'web',
    path: '/desarrollo-web',
    title: 'Diseño web y software a medida para pymes | CUC Hearts',
    description:
      'Webs y software hechos para tu operación, sin plantillas. Sprints de 2 semanas y precio cerrado antes de empezar. Barcelona y CDMX.',
    related: ['why'],
  },
  {
    id: 'seo',
    path: '/seo-local',
    title: 'SEO local para pymes en Barcelona y CDMX | CUC Hearts',
    description:
      'Ponemos en orden tu web y tu ficha de Google para que te encuentren cerca. Informe mensual de visitas, llamadas y búsquedas.',
    related: ['seo'],
  },
  {
    id: 'ai',
    path: '/agentes-ia',
    title: 'Agentes de IA para pymes: citas, cobros y más | CUC Hearts',
    description:
      'Un agente de IA supervisado para una tarea concreta: citas, cotizaciones, cobros o facturas. Tú decides qué responde y cuándo avisa.',
    related: ['sectors'],
  },
  {
    id: 'automation',
    path: '/automatizacion',
    title: 'Automatización de procesos para pymes | CUC Hearts',
    description:
      'Conectamos Holded, Odoo, Shopify, Google Workspace y más para que citas, avisos y formularios avancen sin copiar datos a mano.',
    related: ['integrations'],
  },
  {
    id: 'data',
    path: '/datos-y-reportes',
    title: 'Paneles de datos y reportes para pymes | CUC Hearts',
    description:
      'Ventas, clientes y web en un solo panel, con reportes automáticos. Reunimos tus fuentes de datos y formamos a tu equipo.',
    related: ['integrations'],
  },
]
