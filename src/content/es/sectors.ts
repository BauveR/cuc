import type { SiteContent } from '../types.ts'

export const sectors: SiteContent['sectors'] = {
  eyebrow: 'Sectores',
  title: 'Barcelona–CDMX, cada una con sus retos',
  intro: 'Conocemos el tejido empresarial de ambas ciudades y adaptamos la tecnología a cada sector.',
  cities: { barcelona: 'Barcelona', cdmx: 'Ciudad de México' },
  items: [
    {
      id: 'retail',
      name: 'Comercio y retail',
      description: 'Tienda física y online con el mismo stock, y un panel que te dice qué se vende.',
    },
    {
      id: 'hospitality',
      name: 'Hostelería y turismo',
      description: 'Reservas que se confirman solas y una ficha de Google que trae mesas.',
    },
    {
      id: 'professional-services',
      name: 'Despachos profesionales',
      description: 'Facturas y documentos que entran ordenados, sin perseguir a nadie.',
    },
    {
      id: 'health',
      name: 'Salud y bienestar',
      description: 'Citas y recordatorios automáticos, con los datos tratados según la ley de cada país.',
    },
    {
      id: 'industry',
      name: 'Industria y logística',
      description: 'Integración de ERP, trazabilidad y automatización de operaciones.',
    },
    {
      id: 'education',
      name: 'Educación y formación',
      description: 'Aulas conectadas, plataformas online y gestión de alumnos.',
    },
    {
      id: 'real-estate',
      name: 'Inmobiliarias',
      description: 'Cada interesado recibe respuesta y cita sin esperar a que abras el correo.',
    },
  ],
}
