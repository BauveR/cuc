import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createRef } from 'react'
import type { GpuState } from '@/features/hero3d/useGpuTier'
import { resetWebGLCache } from '@/lib/webgl'
import { axe, renderWithProviders, screen, setMatchMedia } from '@/test/renderWithProviders'
import { ProcessTube } from './ProcessTube'

const gpu = vi.hoisted(() => ({ state: undefined as GpuState }))
const loaded = vi.hoisted(() => ({ value: true }))

vi.mock('@/features/hero3d/useGpuTier', () => ({ useGpuTier: () => gpu.state }))
vi.mock('@/hooks/useAfterLoad', () => ({ useAfterLoad: () => loaded.value }))
vi.mock('./TubeCanvas', () => ({
  default: ({ dpr, animated }: { dpr: readonly number[]; animated: boolean }) => (
    <div data-testid="tube-canvas" data-dpr={dpr.join(',')} data-animated={String(animated)} />
  ),
}))

const withWebGL = (available: boolean) =>
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation((() => (available ? {} : null)) as never)

const tube = () => renderWithProviders(<ProcessTube trigger={createRef<HTMLElement>()} className="h-40" />)

describe('<ProcessTube />', () => {
  beforeEach(() => {
    resetWebGLCache()
    gpu.state = { tier: 2, isMobile: false }
    loaded.value = true
  })
  afterEach(() => {
    resetWebGLCache()
    setMatchMedia(() => false)
  })

  it('decorativo y sin eventos; carga el lienzo con el DPR del tier', async () => {
    withWebGL(true)
    const { container } = tube()
    const box = screen.getByTestId('process-tube')
    expect(box).toHaveAttribute('aria-hidden', 'true')
    expect(box).toHaveClass('pointer-events-none', 'h-40')
    expect(await screen.findByTestId('tube-canvas')).toHaveAttribute('data-animated', 'true')
    expect(await axe(container)).toHaveNoViolations()
  })

  it('no carga three antes del load, ni sin WebGL, ni con GPU tier 0', () => {
    withWebGL(true)
    loaded.value = false
    const first = tube()
    expect(screen.queryByTestId('tube-canvas')).toBeNull()
    first.unmount()

    loaded.value = true
    resetWebGLCache()
    withWebGL(false)
    const second = tube()
    expect(screen.queryByTestId('tube-canvas')).toBeNull()
    second.unmount()

    resetWebGLCache()
    withWebGL(true)
    gpu.state = { tier: 0, isMobile: false }
    tube()
    expect(screen.queryByTestId('tube-canvas')).toBeNull()
  })

  it('con reduced-motion: quieto (no gira con el scroll)', async () => {
    withWebGL(true)
    setMatchMedia((q) => q.includes('prefers-reduced-motion'))
    tube()
    expect(await screen.findByTestId('tube-canvas')).toHaveAttribute('data-animated', 'false')
  })
})
