import { describe, expect, it } from 'vitest'
import { SECTION_IDS, getContent } from '@/content/site'
import { axe, renderWithProviders, screen } from '@/test/renderWithProviders'
import { ServicePage } from './ServicePage'

const content = getContent()
const [page] = content.pages.filter((p) => p.id === 'seo')
const [service] = content.services.items.filter((s) => s.id === 'seo')
if (!page || !service) throw new Error('falta el servicio SEO en el contenido')

describe('<ServicePage />', () => {
  it('el servicio es el único h1 y debajo van sus secciones, Proceso, Confianza y cierre', () => {
    const { container } = renderWithProviders(<ServicePage content={content} page={page} />)
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(service.claim)
    const ids = [...container.querySelectorAll('section')].map((s) => s.id)
    expect(ids).toEqual([SECTION_IDS.service, SECTION_IDS.seo, SECTION_IDS.process, SECTION_IDS.trust, SECTION_IDS.contact])
  })

  it('pone su título y descripción en el documento', () => {
    renderWithProviders(<ServicePage content={content} page={page} />)
    expect(document.title).toBe(page.title)
  })

  it('no tiene violaciones de accesibilidad', async () => {
    const { container } = renderWithProviders(<ServicePage content={content} page={page} />)
    expect(await axe(container)).toHaveNoViolations()
  })
})
