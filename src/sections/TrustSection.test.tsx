import { describe, expect, it } from 'vitest'
import { getContent } from '@/content/site'
import { axe, renderWithProviders, screen, within } from '@/test/renderWithProviders'
import { TrustSection } from './TrustSection'

const { trust } = getContent()
const renderSection = () => renderWithProviders(<TrustSection content={trust} />)

describe('<TrustSection />', () => {
  it('región con el titular y los cuatro compromisos con su explicación', () => {
    renderSection()
    const region = screen.getByRole('region', { name: trust.title })
    const titles = within(region).getAllByRole('heading', { level: 3 }).map((h) => h.textContent)
    expect(titles).toEqual(trust.items.map((p) => p.title))
    for (const point of trust.items) expect(screen.getByText(point.description)).toBeInTheDocument()
  })

  it('no tiene violaciones de accesibilidad', async () => {
    const { container } = renderSection()
    expect(await axe(container)).toHaveNoViolations()
  })
})
