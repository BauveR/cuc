import { describe, expect, it } from 'vitest'
import { getContent } from '@/content/site'
import { axe, renderWithProviders, screen, within } from '@/test/renderWithProviders'
import { ServicesSection } from './ServicesSection'

const { services, media } = getContent()
const renderSection = () => renderWithProviders(<ServicesSection content={services} imageAlt={media.mirror} />)

describe('<ServicesSection />', () => {
  it('lista ordenada con un h3 por argumento, en orden', () => {
    renderSection()
    const region = screen.getByRole('region', { name: services.title })
    const list = within(region).getByRole('list')
    expect(list.tagName).toBe('OL')
    const titles = within(list).getAllByRole('heading', { level: 3 }).map((h) => h.textContent)
    expect(titles).toEqual(services.items.map((s) => s.title))
  })

  it('cada argumento muestra su afirmación y, si lo tiene, su matiz', () => {
    renderSection()
    for (const item of services.items) {
      expect(screen.getByText(item.claim)).toBeInTheDocument()
      if (item.detail) expect(screen.getByText(item.detail.trim())).toBeInTheDocument()
    }
  })

  it('índice y filete son decorativos (la <ol> ya numera)', () => {
    const { container } = renderSection()
    const first = container.querySelector('li')
    expect(first?.querySelector('[data-rule]')).toHaveAttribute('aria-hidden', 'true')
    expect(within(first as HTMLElement).getByText('01')).toHaveAttribute('aria-hidden', 'true')
  })

  it('textos a los lados de la imagen: antetítulo y h2 a la izquierda, entradilla a la derecha', () => {
    const { container } = renderSection()
    const start = [...container.querySelectorAll('[data-side="start"]')].map((el) => el.textContent)
    const end = [...container.querySelectorAll('[data-side="end"]')].map((el) => el.textContent)
    expect(start).toEqual([services.eyebrow, services.title])
    expect(end).toEqual([services.intro])
    expect(screen.getByRole('heading', { level: 2, name: services.title })).toHaveAttribute('data-side', 'start')
  })

  it('la foto en capas va centrada (columna central 4fr de 3fr·4fr·3fr = 40 %)', () => {
    renderSection()
    const frame = screen.getByRole('img', { name: media.mirror })
    expect(frame.parentElement).toHaveClass('mx-auto', 'md:w-2/5', 'lg:w-full')
  })

  it('no tiene violaciones de accesibilidad', async () => {
    const { container } = renderSection()
    expect(await axe(container)).toHaveNoViolations()
  })
})
