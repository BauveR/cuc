import { describe, expect, it } from 'vitest'
import { getContent } from '@/content/site'
import { axe, renderWithProviders, screen, within } from '@/test/renderWithProviders'
import { ClosingSection } from './ClosingSection'

const { trust, cta, media, services } = getContent()
const renderSection = () => renderWithProviders(<ClosingSection cta={cta} services={services.items} imageAlt={media.plate} />)

describe('<ClosingSection />', () => {
  it('destino de #contacto, nombrada por el titular de la llamada a la acción', () => {
    renderSection()
    expect(screen.getByRole('region', { name: cta.title })).toHaveAttribute('id', 'contacto')
  })

  it('la imagen junto al formulario', () => {
    renderSection()
    const region = screen.getByRole('region', { name: cta.title })
    expect(within(region).getByRole('img', { name: media.plate })).toBeInTheDocument()
    expect(within(region).getByRole('button', { name: cta.form.submit })).toBeInTheDocument()
  })

  it('la propuesta de valor ya no va aquí (tiene su propia sección)', () => {
    renderSection()
    expect(screen.queryByRole('heading', { name: trust.title })).not.toBeInTheDocument()
  })

  it('no tiene violaciones de accesibilidad', async () => {
    const { container } = renderSection()
    expect(await axe(container)).toHaveNoViolations()
  })
})
