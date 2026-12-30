import { describe, expect, it } from 'vitest'
import { getContent } from '@/content/site'
import { axe, renderWithProviders, screen } from '@/test/renderWithProviders'
import { TrustSection } from './TrustSection'

const { trust } = getContent()
const renderSection = () => renderWithProviders(<TrustSection content={trust} />)

describe('<TrustSection />', () => {
  it('sección propia (#confianza), nombrada por su titular', () => {
    renderSection()
    expect(screen.getByRole('region', { name: trust.title })).toHaveAttribute('id', 'confianza')
  })

  it('los cuatro compromisos, en orden, con su explicación', () => {
    renderSection()
    const titles = screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)
    expect(titles).toEqual(trust.items.map((p) => p.title))
    for (const point of trust.items) expect(screen.getByText(point.description)).toBeInTheDocument()
    expect(screen.getAllByRole('listitem')).toHaveLength(trust.items.length)
  })

  it('cada compromiso entra en cascada', () => {
    renderSection()
    for (const item of screen.getAllByRole('listitem')) expect(item).toHaveAttribute('data-entrance')
  })

  it('no tiene violaciones de accesibilidad', async () => {
    const { container } = renderSection()
    expect(await axe(container)).toHaveNoViolations()
  })
})
