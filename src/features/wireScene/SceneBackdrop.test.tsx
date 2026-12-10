import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { GpuState } from '@/features/hero3d/useGpuTier'
import { resetWebGLCache } from '@/lib/webgl'
import { axe, renderWithProviders, screen, setMatchMedia } from '@/test/renderWithProviders'
import { SceneBackdrop } from './SceneBackdrop'

const gpu = vi.hoisted(() => ({ state: undefined as GpuState }))
const loaded = vi.hoisted(() => ({ value: true }))

vi.mock('@/features/hero3d/useGpuTier', () => ({ useGpuTier: () => gpu.state }))
vi.mock('@/hooks/useAfterLoad', () => ({ useAfterLoad: () => loaded.value }))
vi.mock('./WireCanvas', () => ({
  default: ({ dpr, animated }: { dpr: readonly number[]; animated: boolean }) => (
    <div data-testid="wire-canvas" data-dpr={dpr.join(',')} data-animated={String(animated)} />
  ),
}))

const withWebGL = (available: boolean) =>
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation((() => (available ? {} : null)) as never)

describe('<SceneBackdrop />', () => {
  beforeEach(() => {
    resetWebGLCache()
    gpu.state = { tier: 2, isMobile: false }
    loaded.value = true
  })
  afterEach(() => {
    resetWebGLCache()
    setMatchMedia(() => false)
  })

  it('fondo de papel fijo y decorativo; carga la escena con el DPR del tier', async () => {
    withWebGL(true)
    const { container } = renderWithProviders(<SceneBackdrop />)
    expect(screen.getByTestId('scene-backdrop')).toHaveAttribute('aria-hidden', 'true')
    expect(screen.getByTestId('scene-backdrop')).toHaveClass('fixed', 'bg-paper')
    const canvas = await screen.findByTestId('wire-canvas')
    expect(canvas).toHaveAttribute('data-dpr', '1,2')
    expect(canvas).toHaveAttribute('data-animated', 'true')
    expect(await axe(container)).toHaveNoViolations()
  })

  it('no carga three antes del load (no compite con el LCP)', () => {
    withWebGL(true)
    loaded.value = false
    renderWithProviders(<SceneBackdrop />)
    expect(screen.queryByTestId('wire-canvas')).toBeNull()
  })

  it('sin WebGL o con GPU sin capacidad: solo papel', () => {
    withWebGL(false)
    const { unmount } = renderWithProviders(<SceneBackdrop />)
    expect(screen.queryByTestId('wire-canvas')).toBeNull()
    unmount()
    resetWebGLCache()
    withWebGL(true)
    gpu.state = { tier: 0, isMobile: false }
    renderWithProviders(<SceneBackdrop />)
    expect(screen.queryByTestId('wire-canvas')).toBeNull()
  })

  it('con reduced-motion: fotograma fijo, sin avance con el scroll', async () => {
    withWebGL(true)
    setMatchMedia((q) => q.includes('prefers-reduced-motion'))
    renderWithProviders(<SceneBackdrop />)
    expect(await screen.findByTestId('wire-canvas')).toHaveAttribute('data-animated', 'false')
  })
})
