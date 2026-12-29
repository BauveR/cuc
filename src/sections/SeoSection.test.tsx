import { describe, expect, it } from 'vitest'
import { getContent } from '@/content/site'
import { axe, renderWithProviders, screen, within } from '@/test/renderWithProviders'
import { SeoSection } from './SeoSection'

const { seo } = getContent()
const renderSection = () => renderWithProviders(<SeoSection content={seo} />)

describe('<SeoSection />', () => {
  it('región con el titular y los cuatro puntos en orden', () => {
    renderSection()
    const region = screen.getByRole('region', { name: seo.title })
    const list = within(region).getByRole('list')
    const titles = within(list).getAllByRole('heading', { level: 3 }).map((h) => h.textContent)
    expect(titles).toEqual(seo.items.map((p) => p.title))
    for (const point of seo.items) expect(screen.getByText(point.description)).toBeInTheDocument()
  })

  it('muestra el aviso sin promesas de posición', () => {
    renderSection()
    expect(screen.getByText(seo.note)).toBeInTheDocument()
  })

  it('no tiene violaciones de accesibilidad', async () => {
    const { container } = renderSection()
    expect(await axe(container)).toHaveNoViolations()
  })
})
