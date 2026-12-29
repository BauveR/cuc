import { describe, expect, it } from 'vitest'
import { getContent } from '@/content/site'
import { axe, renderWithProviders, screen, within } from '@/test/renderWithProviders'
import { ServicesSection } from './ServicesSection'

const { services } = getContent()
const renderSection = () => renderWithProviders(<ServicesSection content={services} />)

describe('<ServicesSection />', () => {
  it('región con el titular y una lista ordenada con los cinco servicios', () => {
    renderSection()
    const region = screen.getByRole('region', { name: services.title })
    const list = within(region).getByRole('list')
    expect(list.tagName).toBe('OL')
    expect(within(list).getAllByRole('listitem')).toHaveLength(5)
    const claims = within(list).getAllByRole('heading', { level: 3 }).map((h) => h.textContent)
    expect(claims).toEqual(services.items.map((s) => s.claim))
  })

  it('cada servicio muestra su categoría y su descripción', () => {
    renderSection()
    for (const service of services.items) {
      expect(screen.getByText(service.name)).toBeInTheDocument()
      expect(screen.getByText(service.description)).toBeInTheDocument()
    }
  })

  it('no tiene violaciones de accesibilidad', async () => {
    const { container } = renderSection()
    expect(await axe(container)).toHaveNoViolations()
  })
})
