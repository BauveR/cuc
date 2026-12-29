import { describe, expect, it } from 'vitest'
import { getContent } from '@/content/site'
import { axe, renderWithProviders, screen, within } from '@/test/renderWithProviders'
import { ServicesSection } from './ServicesSection'

const { services, pages } = getContent()
const renderSection = () => renderWithProviders(<ServicesSection content={services} pages={pages} />)

describe('<ServicesSection />', () => {
  it('región con el titular y una lista ordenada con los cinco servicios', () => {
    renderSection()
    const region = screen.getByRole('region', { name: services.title })
    const list = within(region).getByRole('list')
    expect(list.tagName).toBe('OL')
    expect(within(list).getAllByRole('listitem')).toHaveLength(5)
    // El enlace añade una flecha decorativa (aria-hidden) tras la afirmación.
    const claims = within(list)
      .getAllByRole('heading', { level: 3 })
      .map((h) => h.textContent?.replace('→', '').trim())
    expect(claims).toEqual(services.items.map((s) => s.claim))
  })

  it('cada servicio muestra su categoría y su descripción', () => {
    renderSection()
    for (const service of services.items) {
      expect(screen.getByText(service.name)).toBeInTheDocument()
      expect(screen.getByText(service.description)).toBeInTheDocument()
    }
  })

  it('cada servicio enlaza a su página', () => {
    renderSection()
    for (const page of pages) {
      const claim = services.items.find((s) => s.id === page.id)?.claim ?? page.id
      expect(screen.getByRole('link', { name: (name) => name.startsWith(claim) })).toHaveAttribute('href', page.path)
    }
  })

  it('las tarjetas de cristal (titular + un servicio cada una) van sobre la escena 3D', () => {
    renderSection()
    const cards = screen.getByTestId('scrub-scene').querySelectorAll('[data-glass]')
    expect(cards).toHaveLength(services.items.length + 1)
    expect(cards[0]).toContainElement(screen.getByRole('heading', { level: 2, name: services.title }))
  })

  it('no tiene violaciones de accesibilidad', async () => {
    const { container } = renderSection()
    expect(await axe(container)).toHaveNoViolations()
  })
})
