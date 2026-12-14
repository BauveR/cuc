import { describe, expect, it } from 'vitest'
import { getContent } from '@/content/site'
import { axe, renderWithProviders, screen } from '@/test/renderWithProviders'
import { SectorsSection } from './SectorsSection'

const { sectors, media } = getContent()

describe('<SectorsSection />', () => {
  it('renderiza un artículo por sector con nombre y descripción', () => {
    renderWithProviders(<SectorsSection content={sectors} media={media} />)
    expect(screen.getAllByRole('article')).toHaveLength(sectors.items.length)
    for (const sector of sectors.items) {
      expect(screen.getByRole('heading', { level: 3, name: sector.name })).toBeInTheDocument()
      expect(screen.getByText(sector.description)).toBeInTheDocument()
    }
  })

  it('Barcelona entra por la izquierda y CDMX por la derecha, cada una con su pie', () => {
    renderWithProviders(<SectorsSection content={sectors} media={media} />)
    const barcelona = screen.getByText(sectors.cities.barcelona).closest('figure') as HTMLElement
    const cdmx = screen.getByText(sectors.cities.cdmx).closest('figure') as HTMLElement
    expect(barcelona).toHaveAttribute('data-enter', 'start')
    expect(cdmx).toHaveAttribute('data-enter', 'end')
    expect(barcelona.compareDocumentPosition(cdmx) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(screen.getByRole('img', { name: media['city-barcelona'] })).toBeInTheDocument()
    expect(screen.getByRole('img', { name: media['city-cdmx'] })).toBeInTheDocument()
    // Profundidades distintas: cada ciudad se mueve a su velocidad.
    const depths = [barcelona, cdmx].map((f) =>
      f.querySelector('[data-parallax-depth]')?.getAttribute('data-parallax-depth'),
    )
    expect(new Set(depths).size).toBe(2)
  })

  it('los sectores aparecen con el scroll (desde abajo), numerados', () => {
    renderWithProviders(<SectorsSection content={sectors} media={media} />)
    for (const item of screen.getAllByRole('listitem')) expect(item).toHaveAttribute('data-enter', 'up')
  })

  it('no tiene violaciones de accesibilidad', async () => {
    const { container } = renderWithProviders(<SectorsSection content={sectors} media={media} />)
    expect(await axe(container)).toHaveNoViolations()
  })
})
