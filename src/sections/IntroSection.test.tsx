import { describe, expect, it } from 'vitest'
import { getContent } from '@/content/site'
import { axe, renderWithProviders, screen } from '@/test/renderWithProviders'
import { IntroSection } from './IntroSection'

const { hero, cta } = getContent()
const TITLE = `${hero.title} ${hero.titleAccent}`

describe('<IntroSection />', () => {
  it('es el único h1 y nombra la sección', () => {
    renderWithProviders(<IntroSection content={hero} cta={cta} />)
    expect(screen.getByRole('heading', { level: 1, name: TITLE })).toBeInTheDocument()
    expect(screen.getByRole('region', { name: TITLE })).toHaveAttribute('id', 'inicio')
  })

  it('el titular se lee entero una sola vez (las líneas visibles van aria-hidden)', () => {
    renderWithProviders(<IntroSection content={hero} cta={cta} />)
    const h1 = screen.getByRole('heading', { level: 1 })
    expect(h1.querySelector('[aria-hidden="true"]')).toHaveTextContent(hero.titleAccent)
    expect(screen.getByText(TITLE)).toHaveClass('sr-only')
  })

  it('el CTA principal no incluye la flecha decorativa en su nombre', () => {
    renderWithProviders(<IntroSection content={hero} cta={cta} />)
    expect(screen.getByRole('link', { name: hero.primaryCta.label })).toBeInTheDocument()
  })

  it('muestra la entradilla y los dos CTA con sus destinos', () => {
    renderWithProviders(<IntroSection content={hero} cta={cta} />)
    expect(screen.getByText(hero.lead)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: hero.primaryCta.label })).toHaveAttribute('href', hero.primaryCta.href)
    expect(screen.getByRole('link', { name: hero.secondaryCta.label })).toHaveAttribute('href', hero.secondaryCta.href)
  })

  it('es transparente para dejar ver el hero 3D', () => {
    renderWithProviders(<IntroSection content={hero} cta={cta} />)
    expect(screen.getByRole('region')).toHaveAttribute('data-tone', 'transparent')
  })

  it('no tiene violaciones de accesibilidad', async () => {
    const { container } = renderWithProviders(<IntroSection content={hero} cta={cta} />)
    expect(await axe(container)).toHaveNoViolations()
  })
})
