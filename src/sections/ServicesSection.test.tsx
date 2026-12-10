import { describe, expect, it } from 'vitest'
import { getContent } from '@/content/site'
import { axe, renderWithProviders, screen, within } from '@/test/renderWithProviders'
import { ServicesSection } from './ServicesSection'

const { services, media } = getContent()
const renderSection = () => renderWithProviders(<ServicesSection content={services} imageAlt={media.mirror} />)
const step = (container: HTMLElement, n: number) => [...container.querySelectorAll(`[data-step="${n}"]`)]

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

  it('paso 0: titular a la izquierda y entradilla a la derecha de la imagen', () => {
    const { container } = renderSection()
    const [left, right] = step(container, 0)
    expect(left).toHaveAttribute('data-side', 'start')
    expect(within(left as HTMLElement).getByRole('heading', { level: 2 })).toHaveTextContent(services.title)
    expect(right).toHaveAttribute('data-side', 'end')
    expect(right).toHaveTextContent(services.intro)
  })

  it('pasos 1–7: un argumento cada uno, alternando izquierda/derecha', () => {
    const { container } = renderSection()
    services.items.forEach((item, i) => {
      const [el] = step(container, i + 1)
      expect(el).toHaveTextContent(item.title)
      expect(el).toHaveAttribute('data-side', i % 2 === 0 ? 'start' : 'end')
    })
  })

  it('la imagen marca el recorrido del parallax (escena fija) y el índice es decorativo', () => {
    const { container } = renderSection()
    expect(screen.getByRole('img', { name: media.mirror }).closest('[data-parallax-track]')).not.toBeNull()
    expect(within(container.querySelector('li') as HTMLElement).getByText('01')).toHaveAttribute('aria-hidden', 'true')
  })

  it('no tiene violaciones de accesibilidad', async () => {
    const { container } = renderSection()
    expect(await axe(container)).toHaveNoViolations()
  })
})
