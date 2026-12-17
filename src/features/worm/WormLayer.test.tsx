import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { GpuState } from '@/features/hero3d/useGpuTier'
import { resetWebGLCache } from '@/lib/webgl'
import { axe, renderWithProviders, screen, setMatchMedia } from '@/test/renderWithProviders'
import { WormLayer } from './WormLayer'

const gpu = vi.hoisted(() => ({ state: undefined as GpuState }))
vi.mock('@/features/hero3d/useGpuTier', () => ({ useGpuTier: () => gpu.state }))
vi.mock('@/hooks/useAfterLoad', () => ({ useAfterLoad: () => true }))
vi.mock('./WormCanvas', () => ({
  default: ({ animated, dpr }: { animated: boolean; dpr: readonly number[] }) => (
    <div data-testid="worm-canvas" data-animated={String(animated)} data-dpr={dpr.join(',')} />
  ),
}))

const withWebGL = (available: boolean) =>
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation((() => (available ? {} : null)) as never)

describe('<WormLayer drops={1} />', () => {
  beforeEach(() => {
    resetWebGLCache()
    gpu.state = { tier: 2, isMobile: false }
  })
  afterEach(() => {
    resetWebGLCache()
    setMatchMedia(() => false)
  })

  it('decorativa, sin eventos, con la parte de arriba fundida; carga el lienzo', async () => {
    withWebGL(true)
    const { container } = renderWithProviders(<WormLayer className="absolute" drops={1} />)
    const layer = screen.getByTestId('worm-layer')
    expect(layer).toHaveAttribute('aria-hidden', 'true')
    expect(layer).toHaveClass('pointer-events-none', 'absolute')
    expect(layer.className).toContain('mask-image')
    const canvas = await screen.findByTestId('worm-canvas')
    expect(canvas).toHaveAttribute('data-animated', 'true')
    expect(canvas).toHaveAttribute('data-dpr', '1,1.5') // escritorio (tier 2: hasta 2×) → como mucho 1.5×
    expect(await axe(container)).toHaveNoViolations()
  })

  it('con reduced-motion aparece en reposo (sin animar)', async () => {
    withWebGL(true)
    setMatchMedia((q) => q.includes('prefers-reduced-motion'))
    renderWithProviders(<WormLayer drops={1} />)
    expect(await screen.findByTestId('worm-canvas')).toHaveAttribute('data-animated', 'false')
  })

  it('sin WebGL o sin GPU capaz, no aparece', () => {
    withWebGL(false)
    renderWithProviders(<WormLayer drops={1} />)
    expect(screen.queryByTestId('worm-canvas')).toBeNull()
    resetWebGLCache()
    withWebGL(true)
    gpu.state = { tier: 0, isMobile: false }
    renderWithProviders(<WormLayer drops={1} />)
    expect(screen.queryByTestId('worm-canvas')).toBeNull()
  })
})
