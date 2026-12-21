import { describe, expect, it } from 'vitest'
import { renderWithProviders, screen } from '@/test/renderWithProviders'
import { Section } from './Section'

describe('<Section />', () => {
  const renderSection = (tone?: 'inverse') =>
    renderWithProviders(
      <Section id="servicios" labelledBy="t" {...(tone && { tone })}>
        <h2 id="t">Servicios</h2>
      </Section>,
    )

  it('es un landmark con nombre accesible, ancla y data-section', () => {
    renderSection()
    const region = screen.getByRole('region', { name: 'Servicios' })
    expect(region).toHaveAttribute('id', 'servicios')
    expect(region).toHaveAttribute('data-section', 'servicios')
    expect(region).toHaveAttribute('data-tone', 'paper')
  })

  it('aplica el tono indicado', () => {
    renderSection('inverse')
    expect(screen.getByRole('region')).toHaveClass('bg-inverse', 'text-on-inverse')
  })

  it('a sangre (bleed): sin márgenes ni contenedor, el contenido va directo', () => {
    renderWithProviders(
      <Section id="servicios" labelledBy="t" bleed>
        <h2 id="t">Título</h2>
      </Section>,
    )
    const region = screen.getByRole('region')
    expect(region).not.toHaveClass('px-gutter', 'py-section')
    expect(screen.getByRole('heading').parentElement).toBe(region)
  })
})
