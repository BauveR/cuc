import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useRef } from 'react'
import { render } from '@testing-library/react'
import { ScrollTrigger, gsap } from '@/lib/gsap'
import { useVideoScrub, type ScrubRange } from './useVideoScrub'

type Config = Parameters<typeof ScrollTrigger.create>[0]
type Tick = () => void

let tick: Tick = () => undefined
const config = (): Config => vi.mocked(ScrollTrigger.create).mock.calls.at(-1)?.[0] ?? {}
const progress = (p: number) => config().onUpdate?.({ progress: p } as ScrollTrigger)

/** Escena con pista propia (ref) y tramo/fps configurables. */
function Stage(range: ScrubRange) {
  const video = useRef<HTMLVideoElement>(null)
  const track = useRef<HTMLDivElement>(null)
  useVideoScrub(video, track, true, range)
  return (
    <div ref={track}>
      <video ref={video} muted />
    </div>
  )
}

const mount = (range: ScrubRange) => {
  const utils = render(<Stage {...range} />)
  const video = utils.container.querySelector('video') as HTMLVideoElement
  Object.defineProperty(video, 'duration', { value: 1 })
  Object.defineProperty(video, 'seeking', { value: false })
  return { ...utils, video }
}

describe('useVideoScrub · pista propia', () => {
  beforeEach(() => {
    vi.spyOn(ScrollTrigger, 'create')
    vi.spyOn(gsap.ticker, 'add').mockImplementation(((fn: Tick) => (tick = fn)) as never)
    vi.spyOn(gsap.ticker, 'remove')
  })
  afterEach(() => vi.restoreAllMocks())

  it('acepta una ref como disparador y un tramo propio (escena fija)', () => {
    const { container } = mount({ start: 'top bottom', end: 'bottom bottom' })
    expect(config().trigger).toBe(container.firstElementChild)
    expect([config().start, config().end]).toEqual(['top bottom', 'bottom bottom'])
  })

  it.each([
    [60, true],
    [30, false],
  ] as const)('a %i fps, un cambio de 10 ms hace seek: %s (umbral = medio fotograma)', (fps, seeks) => {
    const { video } = mount({ start: 'top bottom', end: 'bottom bottom', fps })
    progress(0.01) // 10 ms: entre 1/120 s y 1/60 s
    tick()
    expect(video.currentTime > 0).toBe(seeks)
  })
})
