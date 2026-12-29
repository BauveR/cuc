import { describe, expect, it } from 'vitest'
import { getContent } from '@/content/site'
import { axe, renderWithProviders, screen, within } from '@/test/renderWithProviders'
import { ClosingSection } from './ClosingSection'

const { trust, cta, media, services } = getContent()
const renderSection = () => renderWithProviders(<ClosingSection trust={trust} cta={cta} services={services.items} imageAlt={media.plate} />)

describe('<ClosingSection />', () => {
  it('una sola región, destino de #contacto, nombrada por el titular de Confianza', () => {
    renderSection()
    expect(screen.getByRole('region', { name: trust.title })).toHaveAttribute('id', 'contacto')
  })

  it('el titular va sobre la imagen, en blanco', () => {
    renderSection()
    const overlay = screen.getByRole('heading', { level: 2, name: trust.title }).closest('.text-white')
    expect(overlay?.parentElement).toContainElement(screen.getByRole('img', { name: media.plate }))
  })

  it('los cuatro compromisos con su explicación', () => {
    renderSection()
    const titles = screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)
    expect(titles).toEqual(trust.items.map((p) => p.title))
    for (const point of trust.items) expect(screen.getByText(point.description)).toBeInTheDocument()
  })

  it('debajo, la llamada a la acción con el formulario', () => {
    renderSection()
    const region = screen.getByRole('region', { name: trust.title })
    expect(within(region).getByRole('heading', { level: 2, name: cta.title })).toBeInTheDocument()
    expect(within(region).getByRole('button', { name: cta.form.submit })).toBeInTheDocument()
  })

  it('no tiene violaciones de accesibilidad', async () => {
    const { container } = renderSection()
    expect(await axe(container)).toHaveNoViolations()
  })
})
