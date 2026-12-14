import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { GpuState } from '@/features/hero3d/useGpuTier'
import { resetWebGLCache } from '@/lib/webgl'
import { axe, renderWithProviders, screen, setMatchMedia } from '@/test/renderWithProviders'
import { HeroRunner } from './HeroRunner'

const gpu = vi.hoisted(() => ({ state: undefined as GpuState }))
const loaded = vi.hoisted(() => ({ value: true }))

vi.mock('@/features/hero3d/useGpuTier', () => ({ useGpuTier: () => gpu.state }))
vi.mock('@/hooks/useAfterLoad', () => ({ useAfterLoad: () => loaded.value }))
vi.mock('./RunnerCanvas', () => ({
  default: ({ dpr, animated }: { dpr: readonly number[]; animated: boolean }) => (
    <div data-testid="runner-canvas" data-dpr={dpr.join(',')} data-animated={String(animated)} />
  ),
}))

const withWebGL = (available: boolean) =>
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation((() => (available ? {} : null)) as never)

describe('<HeroRunner />', () => {
  beforeEach(() => {
    resetWebGLCache()
    gpu.state = { tier: 2, isMobile: true }
    loaded.value = true
  })
  afterEach(() => {
    resetWebGLCache()
    setMatchMedia(() => false)
  })

  it('decorativo y sin eventos; carga el lienzo con el DPR del tier', async () => {
    withWebGL(true)
    const { container } = renderWithProviders(<HeroRunner />)
    const layer = screen.getByTestId('hero-runner')
    expect(layer).toHaveAttribute('aria-hidden', 'true')
    expect(layer).toHaveClass('pointer-events-none', 'absolute')
    const canvas = await screen.findByTestId('runner-canvas')
    expect(canvas).toHaveAttribute('data-dpr', '1,1.5')
    expect(canvas).toHaveAttribute('data-animated', 'true')
    expect(await axe(container)).toHaveNoViolations()
  })

  it('no carga three antes del load (no compite con el LCP)', () => {
    withWebGL(true)
    loaded.value = false
    renderWithProviders(<HeroRunner />)
    expect(screen.queryByTestId('runner-canvas')).toBeNull()
  })

  it('sin WebGL o con GPU tier 0: no aparece', () => {
    withWebGL(false)
    const { unmount } = renderWithProviders(<HeroRunner />)
    expect(screen.queryByTestId('runner-canvas')).toBeNull()
    unmount()
    resetWebGLCache()
    withWebGL(true)
    gpu.state = { tier: 0, isMobile: false }
    renderWithProviders(<HeroRunner />)
    expect(screen.queryByTestId('runner-canvas')).toBeNull()
  })

  it('con reduced-motion: pose fija', async () => {
    withWebGL(true)
    setMatchMedia((q) => q.includes('prefers-reduced-motion'))
    renderWithProviders(<HeroRunner />)
    expect(await screen.findByTestId('runner-canvas')).toHaveAttribute('data-animated', 'false')
  })
})
