import { describe, expect, it, vi } from 'vitest'
import { SECTION_IDS, getContent } from '@/content/site'
import { axe, renderWithProviders, screen } from '@/test/renderWithProviders'
import { App } from './App'

const { hero } = getContent()

describe('<App />', () => {
  it('renderiza el claim como encabezado principal', () => {
    renderWithProviders(<App />)
    expect(screen.getByRole('heading', { level: 1, name: `${hero.title} ${hero.titleAccent}` })).toBeInTheDocument()
  })

  it('expone el landmark main con el ancla del SkipLink y foco programático', () => {
    renderWithProviders(<App />)
    const main = screen.getByRole('main')
    expect(main).toHaveAttribute('id', SECTION_IDS.main)
    expect(main).toHaveAttribute('tabindex', '-1')
  })

  it('incluye la escena de fondo decorativa fuera del main', () => {
    renderWithProviders(<App />)
    expect(screen.getByRole('main')).not.toContainElement(screen.getByTestId('scene-backdrop'))
  })

  it('sin intro no hay cortinilla y la página es interactiva', () => {
    renderWithProviders(<App />)
    expect(screen.queryByTestId('intro-curtain')).not.toBeInTheDocument()
    expect(screen.getByRole('main').closest('[inert]')).toBeNull()
  })

  it('con intro muestra la cortinilla sin sacar la página del árbol accesible', () => {
    renderWithProviders(<App onIntroLift={vi.fn()} />)
    expect(screen.getByTestId('intro-curtain')).toHaveAttribute('aria-hidden', 'true')
    expect(screen.getByRole('main')).toBeInTheDocument() // landmark disponible durante la intro
    expect(screen.getByRole('main').closest('[inert]')).toBeNull()
  })

  it('no tiene violaciones de accesibilidad detectables', async () => {
    const { container } = renderWithProviders(<App />)
    expect(await axe(container)).toHaveNoViolations()
  })
})
