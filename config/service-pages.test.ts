import { describe, expect, it } from 'vitest'
import { getContent } from '../src/content/site.ts'
import { buildSitemap } from './seo-files.ts'
import { buildHeadTags } from './seo-tags.ts'
import { pageFile, pageHtml } from './service-pages.ts'

const content = getContent()
const SITE = 'https://www.marca.es'
const [page] = content.pages
if (!page) throw new Error('sin páginas de servicio')

const homeTags = buildHeadTags(content, SITE)
const home = `<html><head><title>Home</title>
    <meta
      name="description"
      content="Desc home"
    />
    ${homeTags}</head><body><div id="root"></div></body></html>`

describe('páginas de servicio en el build', () => {
  it('cada página va a su carpeta: /desarrollo-web → desarrollo-web/index.html', () => {
    expect(pageFile({ path: '/desarrollo-web' })).toBe('desarrollo-web/index.html')
  })

  it('cambia título, descripción, canonical y Open Graph; el resto del HTML se queda', () => {
    const tags = { home: homeTags, page: buildHeadTags(content, SITE, true, page) }
    const html = pageHtml(home, page, tags)
    expect(html).toContain(`<title>${page.title}</title>`)
    expect(html).toContain(`<meta name="description" content="${page.description}" />`)
    expect(html).toContain(`<link rel="canonical" href="${SITE}${page.path}" />`)
    expect(html).toContain(`<meta property="og:url" content="${SITE}${page.path}" />`)
    expect(html).not.toContain('Desc home')
    expect(html).toContain('<div id="root"></div>')
  })

  it('falla si el HTML de la home no tiene lo que hay que sustituir', () => {
    expect(() => pageHtml('<html></html>', page, { home: homeTags, page: '' })).toThrow(/falta/)
  })

  it('el sitemap incluye las páginas', () => {
    const xml = buildSitemap(SITE, '2026-12-29', ['/', page.path])
    expect(xml).toContain(`<loc>${SITE}/</loc>`)
    expect(xml).toContain(`<loc>${SITE}${page.path}</loc>`)
  })
})
