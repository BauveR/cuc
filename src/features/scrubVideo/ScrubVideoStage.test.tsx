import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, fireEvent } from '@testing-library/react'
import { existsSync, statSync } from 'node:fs'
import { axe, renderWithProviders, screen, setMatchMedia } from '@/test/renderWithProviders'
import { INTEGRATIONS_VIDEO as CONFIG } from './integrations.config'
import { PRELOAD_MARGIN, ScrubVideoStage } from './ScrubVideoStage'

const afterLoad = vi.hoisted(() => ({ value: true }))
const scrub = vi.hoisted(() => ({ calls: [] as unknown[][] }))
vi.mock('@/hooks/useAfterLoad', () => ({ useAfterLoad: () => afterLoad.value }))
vi.mock('@/features/heroVideo/useVideoScrub', () => ({
  useVideoScrub: (...args: unknown[]) => void scrub.calls.push(args),
}))

/** IntersectionObserver controlable: `enter()` simula acercarse al viewport. */
let enter = (): void => undefined
let ioOptions: IntersectionObserverInit | undefined
class IO {
  constructor(cb: IntersectionObserverCallback, options?: IntersectionObserverInit) {
    ioOptions = options
    enter = () => cb([{ isIntersecting: true } as IntersectionObserverEntry], this as never)
  }
  observe = vi.fn()
  disconnect = vi.fn()
}

const stage = () => screen.getByTestId('scrub-video')
const video = () => stage().querySelector('video')

describe('<ScrubVideoStage />', () => {
  beforeEach(() => {
    afterLoad.value = true
    scrub.calls = []
    vi.stubGlobal('IntersectionObserver', IO)
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined)
    vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => undefined)
  })
  afterEach(() => setMatchMedia(() => false))

  it('medio decorativo, contenido encima accesible y pista larga para el scrub', async () => {
    const { container } = renderWithProviders(<ScrubVideoStage>{<p>encima</p>}</ScrubVideoStage>)
    expect(screen.getByTestId('scrub-media')).toHaveAttribute('aria-hidden', 'true')
    expect(screen.getByText('encima')).toBeVisible()
    expect(stage()).toHaveClass('h-[350svh]') // pista [data-scrub-track]
    expect(stage().querySelector('img')).toHaveAttribute('alt', '')
    expect(await axe(container)).toHaveNoViolations()
  })

  it('no descarga el vídeo hasta acercarse (3 pantallas); luego lo monta sin controles', () => {
    renderWithProviders(<ScrubVideoStage />)
    expect(ioOptions?.rootMargin).toBe(PRELOAD_MARGIN)
    expect(video()).toBeNull()
    act(() => enter())
    expect(video()).toHaveAttribute('src', CONFIG.landscape.src)
    expect(video()?.muted).toBe(true)
    expect(video()).not.toHaveAttribute('controls')
  })

  it('al cargar datos aparece y avanza desde que la escena asoma hasta que se suelta', () => {
    renderWithProviders(<ScrubVideoStage />)
    act(() => enter())
    fireEvent.loadedMetadata(video() as HTMLVideoElement)
    fireEvent.loadedData(video() as HTMLVideoElement)
    expect(video()).toHaveAttribute('data-loaded', 'true')
    const last = scrub.calls.at(-1) ?? []
    expect(last[2]).toBe(true)
    expect(last[3]).toEqual({ start: 'top bottom', end: 'bottom bottom', fps: 30 })
    expect(HTMLMediaElement.prototype.play).toHaveBeenCalled() // despertar iOS
  })

  it('elige encuadre: vertical en ventana vertical, HD en pantallas grandes', () => {
    setMatchMedia((q) => q === CONFIG.portraitQuery || q === CONFIG.hdQuery)
    const { unmount } = renderWithProviders(<ScrubVideoStage />)
    act(() => enter())
    expect(video()).toHaveAttribute('src', CONFIG.portrait.src)
    unmount()
    setMatchMedia((q) => q === CONFIG.hdQuery)
    renderWithProviders(<ScrubVideoStage />)
    act(() => enter())
    expect(video()).toHaveAttribute('src', CONFIG.landscapeHd.src)
  })

  it('con reduced-motion: solo el fotograma, sin pista larga ni fijado', () => {
    setMatchMedia((q) => q.includes('prefers-reduced-motion'))
    renderWithProviders(<ScrubVideoStage />)
    act(() => enter())
    expect(video()).toBeNull()
    expect(stage()).not.toHaveClass('h-[350svh]')
    expect(stage().firstElementChild).toHaveClass('min-h-svh')
  })

  it.each(Object.entries(CONFIG).filter(([, v]) => typeof v === 'object'))(
    '"%s": vídeo y fotogramas existen y el mp4 cabe en su presupuesto',
    (_, r) => {
      const { src, poster, maxBytes } = r as typeof CONFIG.landscape
      for (const f of [src, poster.avif, poster.webp]) expect(existsSync(`public${f}`), f).toBe(true)
      expect(statSync(`public${src}`).size).toBeLessThanOrEqual(maxBytes)
    },
  )
})
