import { afterEach, describe, expect, it, vi } from 'vitest'
import { useRef } from 'react'
import { render } from '@testing-library/react'
import { gsap } from '@/lib/gsap'
import { setMatchMedia } from '@/test/renderWithProviders'
import { RELAY, useStepRelay } from './useStepRelay'

function Harness() {
  const ref = useRef<HTMLDivElement>(null)
  useStepRelay(ref)
  return (
    <div ref={ref}>
      <p data-step="0" data-side="start">titular</p>
      <p data-step="0" data-side="end">entradilla</p>
      <p data-step="2" data-side="end">dos</p>
      <p data-step="1" data-side="start">uno</p>
    </div>
  )
}

type Call = [string, unknown, unknown?, unknown?, unknown?]

const fakeTimeline = (calls: Call[]) => {
  const tl = {
    fromTo: (...a: unknown[]) => (calls.push(['fromTo', ...a] as Call), tl),
    to: (...a: unknown[]) => (calls.push(['to', ...a] as Call), tl),
  }
  return tl as unknown as gsap.core.Timeline
}

const texts = (els: unknown) => (els as HTMLElement[]).map((e) => e.textContent)

describe('useStepRelay', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    setMatchMedia(() => false)
  })

  it('con pantalla ancha releva los pasos en orden, ligado al scroll', () => {
    setMatchMedia((q) => q.includes('min-width: 1024px'))
    const calls: Call[] = []
    const timeline = vi.spyOn(gsap, 'timeline').mockReturnValue(fakeTimeline(calls))
    const { container } = render(<Harness />)

    expect(timeline.mock.calls[0]?.[0]).toMatchObject({
      scrollTrigger: { trigger: container.firstElementChild, start: 'top bottom', end: 'bottom bottom', scrub: true },
    })
    // paso 0 entra · sale 0 / entra 1 · sale 1 / entra 2 · el último se queda
    expect(calls.map(([kind, els]) => [kind, Array.isArray(els) ? texts(els) : 'pausa'])).toEqual([
      ['fromTo', ['titular', 'entradilla']],
      ['to', ['titular', 'entradilla']],
      ['fromTo', ['uno']],
      ['to', ['uno']],
      ['fromTo', ['dos']],
      ['to', 'pausa'],
    ])
    expect(calls[1]?.[3]).toBe(`+=${RELAY.hold}`)
  })

  it('cada lado entra y sale por su lado; solo opacidad y transform', () => {
    setMatchMedia((q) => q.includes('min-width: 1024px'))
    const calls: Call[] = []
    vi.spyOn(gsap, 'timeline').mockReturnValue(fakeTimeline(calls))
    render(<Harness />)
    const hidden = calls[0]?.[2] as { opacity: number; x: (i: number, el: HTMLElement) => number }
    const [start, end] = calls[0]?.[1] as HTMLElement[]
    expect(hidden.opacity).toBe(0)
    expect(hidden.x(0, start as HTMLElement)).toBe(-RELAY.shift)
    expect(hidden.x(1, end as HTMLElement)).toBe(RELAY.shift)
    expect(hidden).not.toHaveProperty('autoAlpha')
  })

  it('en móvil/tablet o con reduced-motion no hay escena: no anima', () => {
    const timeline = vi.spyOn(gsap, 'timeline')
    render(<Harness />)
    expect(timeline).not.toHaveBeenCalled()
  })
})
