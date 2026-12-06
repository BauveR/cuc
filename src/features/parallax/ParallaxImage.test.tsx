import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { existsSync } from 'node:fs'
import { getContent } from '@/content/site'
import { gsap } from '@/lib/gsap'
import { axe, renderWithProviders, screen, setMatchMedia } from '@/test/renderWithProviders'
import { PARALLAX_LAYERS, PARALLAX_WIDTHS, layerUrl } from './parallax.config'
import { ParallaxImage } from './ParallaxImage'

const { media } = getContent()
const layers = (container: HTMLElement) => container.querySelectorAll<HTMLImageElement>('img')

describe('<ParallaxImage />', () => {
  beforeEach(() => vi.spyOn(gsap, 'fromTo').mockReturnValue({} as gsap.core.Tween))
  afterEach(() => vi.restoreAllMocks())

  it('expone un único nombre accesible; las capas son decorativas', () => {
    const { container } = renderWithProviders(<ParallaxImage alt={media.mirror} />)
    expect(screen.getByRole('img', { name: media.mirror })).toBeInTheDocument()
    expect(layers(container)).toHaveLength(PARALLAX_LAYERS.length)
    for (const img of layers(container)) {
      expect(img).toHaveAttribute('alt', '')
      expect(img).toHaveAttribute('loading', 'lazy')
    }
  })

  it('apila las capas de atrás adelante con su profundidad y fuente AVIF', () => {
    const { container } = renderWithProviders(<ParallaxImage alt={media.mirror} />)
    PARALLAX_LAYERS.forEach(({ id, depth }, i) => {
      const img = layers(container)[i]
      expect(img).toHaveAttribute('data-parallax-depth', String(depth))
      expect(img).toHaveAttribute('srcset', expect.stringContaining(`/images/parallax-${id}-640.webp 640w`))
      expect(img?.previousElementSibling).toHaveAttribute('type', 'image/avif')
    })
  })

  it('anima cada capa de +depth a −depth mientras cruza el viewport', () => {
    renderWithProviders(<ParallaxImage alt={media.mirror} />)
    expect(gsap.fromTo).toHaveBeenCalledTimes(PARALLAX_LAYERS.length)
    const [, from, to] = vi.mocked(gsap.fromTo).mock.calls.at(-1) ?? []
    const { depth } = PARALLAX_LAYERS.at(-1) ?? { depth: 0 }
    expect(from).toEqual({ yPercent: depth })
    expect(to).toMatchObject({
      yPercent: -depth,
      ease: 'none',
      scrollTrigger: { start: 'top bottom', end: 'bottom top', scrub: true },
    })
  })

  it('dentro de una escena fija usa su contenedor [data-parallax-track] como recorrido', () => {
    const { container } = renderWithProviders(
      <div data-parallax-track>
        <ParallaxImage alt={media.mirror} />
      </div>,
    )
    const [, , to] = vi.mocked(gsap.fromTo).mock.calls[0] ?? []
    const { scrollTrigger } = to as { scrollTrigger: { trigger: Element } }
    expect(scrollTrigger.trigger).toBe(container.querySelector('[data-parallax-track]'))
  })

  it('con reduced-motion no anima: la foto queda alineada', () => {
    setMatchMedia((q) => q.includes('prefers-reduced-motion'))
    renderWithProviders(<ParallaxImage alt={media.mirror} />)
    expect(gsap.fromTo).not.toHaveBeenCalled()
  })

  it('no tiene violaciones de accesibilidad', async () => {
    const { container } = renderWithProviders(<ParallaxImage alt={media.mirror} />)
    expect(await axe(container)).toHaveNoViolations()
  })
})

describe('capas del parallax', () => {
  it('cada capa no supera el sobrante del marco (8,3 % por lado)', () => {
    for (const { depth } of PARALLAX_LAYERS) expect(Math.abs(depth)).toBeLessThanOrEqual(8)
  })

  it.each(PARALLAX_LAYERS.map((l) => l.id))('"%s" existe en todos los anchos y formatos', (id) => {
    for (const w of PARALLAX_WIDTHS) {
      for (const f of ['avif', 'webp'] as const) {
        expect(existsSync(`public${layerUrl(id, w, f)}`), layerUrl(id, w, f)).toBe(true)
      }
    }
  })
})
