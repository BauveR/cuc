import type { SiteContent } from '../types.ts'

/** SEO local: qué incluye, en lenguaje de cliente, y sin prometer posiciones. */
export const seo: SiteContent['seo'] = {
  eyebrow: 'SEO',
  title: 'Más búsquedas que acaban en llamada',
  intro:
    'Quien busca lo que vendes debería poder llegar a ti. Ponemos en orden tu web y tu ficha de Google, y cada mes te enseñamos cuántas visitas y llamadas han traído. En Barcelona y en Ciudad de México.',
  items: [
    {
      id: 'audit',
      title: 'Revisión inicial',
      description:
        'Comprobamos velocidad, indexación y contenido. Recibes una lista corta de lo que hay que arreglar primero.',
    },
    {
      id: 'google-profile',
      title: 'Ficha de Google',
      description: 'Ponemos al día categorías, horarios, fotos y servicios, y te ayudamos a responder reseñas.',
    },
    {
      id: 'pages',
      title: 'Páginas que responden',
      description: 'Reescribimos hasta 10 páginas con las palabras que usan tus clientes.',
    },
    {
      id: 'report',
      title: 'Informe mensual',
      description: 'Visitas, llamadas y búsquedas, con lo que hicimos y lo que toca el mes siguiente.',
    },
  ],
  note: 'No prometemos el primer puesto en Google: nadie puede garantizarlo. Sí te enseñamos qué hacemos y qué efecto tiene.',
}
