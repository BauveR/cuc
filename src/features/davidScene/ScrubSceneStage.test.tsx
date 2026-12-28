import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act } from '@testing-library/react'
import { existsSync, statSync } from 'node:fs'
import type { GpuState } from '@/features/hero3d/useGpuTier'
import { INTEGRATIONS_VIDEO as POSTERS } from '@/features/scrubVideo/integrations.config'
import { resetWebGLCache } from '@/lib/webgl'
import { axe, renderWithProviders, screen, setMatchMedia } from '@/test/renderWithProviders'
import { DAVID_SCENES } from './david.config'
import { PRELOAD_MARGIN, ScrubSceneStage } from './ScrubSceneStage'

const gpu = vi.hoisted(() => ({ state: { tier: 2, isMobile: false } as GpuState }))
vi.mock('@/features/hero3d/useGpuTier', () => ({ useGpuTier: () => gpu.state }))
vi.mock('@/hooks/useAfterLoad', () => ({ useAfterLoad: () => true }))
vi.mock('./DavidCanvas', () => ({
  default: ({ onReady }: { onReady: () => void }) => (
    <button type="button" data-testid="david-canvas" onClick={onReady} />
  ),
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

const stage = () => screen.getByTestId('scrub-scene')
const layer = () => screen.queryByTestId('scrub-canvas')

describe('<ScrubSceneStage />', () => {
  beforeEach(() => {
    resetWebGLCache()
    gpu.state = { tier: 2, isMobile: false }
    vi.stubGlobal('IntersectionObserver', IO)
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation((() => ({})) as never)
  })
  afterEach(() => setMatchMedia(() => false))

  it('medio decorativo, contenido encima accesible y pista larga para el scroll', async () => {
    const { container } = renderWithProviders(<ScrubSceneStage>{<p>encima</p>}</ScrubSceneStage>)
    expect(screen.getByTestId('scrub-media')).toHaveAttribute('aria-hidden', 'true')
    expect(screen.getByText('encima')).toBeVisible()
    expect(stage()).toHaveClass('h-[350svh]')
    expect(stage().querySelector('img')).toHaveAttribute('alt', '')
    expect(await axe(container)).toHaveNoViolations()
  })

  it('no carga la escena hasta acercarse; aparece al dibujar el primer fotograma', async () => {
    renderWithProviders(<ScrubSceneStage />)
    expect(ioOptions?.rootMargin).toBe(PRELOAD_MARGIN)
    expect(layer()).toBeNull()
    act(() => enter())
    expect(layer()).toHaveAttribute('data-ready', 'false')
    const canvas = await screen.findByTestId('david-canvas')
    act(() => canvas.click())
    expect(layer()).toHaveAttribute('data-ready', 'true')
  })

  it('sin capacidad de GPU: se queda el fotograma', () => {
    gpu.state = { tier: 0, isMobile: false }
    renderWithProviders(<ScrubSceneStage />)
    act(() => enter())
    expect(layer()).toBeNull()
  })

  it('con reduced-motion: solo el fotograma, sin pista larga ni fijado', () => {
    setMatchMedia((q) => q.includes('prefers-reduced-motion'))
    renderWithProviders(<ScrubSceneStage />)
    act(() => enter())
    expect(layer()).toBeNull()
    expect(stage()).not.toHaveClass('h-[350svh]')
    expect(stage().firstElementChild).toHaveClass('min-h-svh')
  })

  it('elige el fotograma vertical en ventana vertical', () => {
    setMatchMedia((q) => q === POSTERS.portraitQuery)
    renderWithProviders(<ScrubSceneStage />)
    expect(stage().querySelector('img')).toHaveAttribute('src', POSTERS.portrait.poster.webp)
  })

  it.each(DAVID_SCENES.map((s) => [s.id, s.url]))('"%s": el GLB existe y pesa menos de 1 MB', (_, url) => {
    expect(existsSync(`public${url}`)).toBe(true)
    expect(statSync(`public${url}`).size).toBeLessThan(1024 * 1024)
  })
})
