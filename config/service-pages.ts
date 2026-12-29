import type { ServicePage } from '../src/content/types.ts'
import { escapeHtml } from './html-meta-plugin.ts'

const TITLE = /<title>[^<]*<\/title>/
const DESCRIPTION = /<meta\s+name="description"\s+content="[^"]*"\s*\/>/

/** Ruta del HTML de una página en dist/: /seo-local → seo-local/index.html. */
export const pageFile = (page: Pick<ServicePage, 'path'>): string => `${page.path.slice(1)}/index.html`

/**
 * HTML de una página de servicio a partir del de la home ya construido: mismo
 * bundle (la app elige la página por la URL) con su título, descripción y
 * etiquetas SEO (canonical, Open Graph…), para que Google las vea sin
 * ejecutar JavaScript. Falla si el HTML no tiene lo que se sustituye.
 */
export const pageHtml = (
  homeHtml: string,
  page: Pick<ServicePage, 'title' | 'description'>,
  tags: { readonly home: string; readonly page: string },
): string => {
  for (const [name, found] of [
    ['<title>', TITLE.test(homeHtml)],
    ['meta description', DESCRIPTION.test(homeHtml)],
    ['etiquetas SEO', homeHtml.includes(tags.home)],
  ] as const) {
    if (!found) throw new Error(`service-pages: falta ${name} en index.html`)
  }
  return homeHtml
    .replace(TITLE, `<title>${escapeHtml(page.title)}</title>`)
    .replace(DESCRIPTION, `<meta name="description" content="${escapeHtml(page.description)}" />`)
    .replace(tags.home, tags.page)
}
