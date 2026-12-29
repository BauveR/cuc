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
    // Manda el nombre del servicio (número y flecha son decorativos, aria-hidden).
    services.items.forEach((s, i) => {
      expect(within(list).getAllByRole('heading', { level: 3 })[i]).toHaveAccessibleName(s.name)
    })
  })

  it('cada servicio muestra su frase y su descripción', () => {
    renderSection()
    for (const service of services.items) {
      expect(screen.getByText(service.claim)).toBeInTheDocument()
      expect(screen.getByText(service.description)).toBeInTheDocument()
    }
  })

  it('cada servicio enlaza a su página', () => {
    renderSection()
    for (const page of pages) {
      const name = services.items.find((s) => s.id === page.id)?.name ?? page.id
      expect(screen.getByRole('link', { name })).toHaveAttribute('href', page.path)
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
