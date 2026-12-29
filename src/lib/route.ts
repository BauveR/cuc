import type { Link, ServicePage } from '@/content/site'

/** Ruta sin barra final (salvo la raíz): /seo-local/ → /seo-local. */
const normalize = (pathname: string): string => pathname.replace(/\/+$/, '') || '/'

/** La página de servicio de esta ruta, o undefined en la home (u otra ruta). */
export const pageFor = (pathname: string, pages: readonly ServicePage[]): ServicePage | undefined =>
  pages.find((page) => page.path === normalize(pathname))

/**
 * Fuera de la home, las anclas del menú y del pie apuntan a la home
 * (#servicios → /#servicios): en una página de servicio esas secciones no están.
 */
export const linksFromHome = (links: readonly Link[]): Link[] =>
  links.map((link) => (link.href.startsWith('#') ? { ...link, href: `/${link.href}` } : link))
