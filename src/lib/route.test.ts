import { describe, expect, it } from 'vitest'
import { getContent } from '@/content/site'
import { linksFromHome, pageFor } from './route'

const { pages } = getContent()

describe('rutas', () => {
  it('encuentra la página de servicio con o sin barra final; la home no es ninguna', () => {
    expect(pageFor('/seo-local', pages)?.id).toBe('seo')
    expect(pageFor('/seo-local/', pages)?.id).toBe('seo')
    expect(pageFor('/', pages)).toBeUndefined()
    expect(pageFor('/otra', pages)).toBeUndefined()
  })

  it('las anclas pasan a apuntar a la home; el resto de enlaces no cambia', () => {
    const links = linksFromHome([
      { label: 'Servicios', href: '#servicios' },
      { label: 'Aviso legal', href: '/aviso-legal' },
    ])
    expect(links.map((l) => l.href)).toEqual(['/#servicios', '/aviso-legal'])
  })

  it('cada servicio tiene una página, con título y descripción que caben en Google', () => {
    expect(pages.map((p) => p.id).sort()).toEqual(getContent().services.items.map((s) => s.id).sort())
    for (const page of pages) {
      expect(page.title.length).toBeLessThanOrEqual(60)
      expect(page.description.length).toBeLessThanOrEqual(160)
      expect(page.path).toMatch(/^\/[a-z-]+$/)
    }
  })
})
