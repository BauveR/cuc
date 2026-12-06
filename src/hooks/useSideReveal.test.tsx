import { afterEach, describe, expect, it, vi } from 'vitest'
import { useRef } from 'react'
import { render } from '@testing-library/react'
import { gsap } from '@/lib/gsap'
import { SIDE_REVEAL, useSideReveal } from './useSideReveal'

function Harness({ enabled }: { readonly enabled: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  useSideReveal(ref, enabled)
  return (
    <div ref={ref}>
      <p data-side="start">a</p>
      <p data-side="start">b</p>
      <div>centro</div>
      <p data-side="end">c</p>
    </div>
  )
}

type Step = [string, unknown, Record<string, unknown>, unknown?]

/** Línea de tiempo falsa que registra cada paso encadenado. */
const fakeTimeline = (steps: Step[]) => {
  const tl = {
    from: (t: unknown, v: Record<string, unknown>, p?: unknown) => (steps.push(['from', t, v, p]), tl),
    to: (t: unknown, v: Record<string, unknown>, p?: unknown) => (steps.push(['to', t, v, p]), tl),
  }
  return tl as unknown as gsap.core.Timeline
}

describe('useSideReveal', () => {
  afterEach(() => vi.restoreAllMocks())

  it('entrada convergente, pausa visible y salida divergente ligadas al scroll', () => {
    const steps: Step[] = []
    const timeline = vi.spyOn(gsap, 'timeline').mockReturnValue(fakeTimeline(steps))
    const { container } = render(<Harness enabled />)

    const root = container.firstElementChild
    expect(timeline.mock.calls[0]?.[0]).toMatchObject({ scrollTrigger: { trigger: root, scrub: true } })
    expect(steps.map(([kind, , v]) => [kind, v['x']])).toEqual([
      ['from', -SIDE_REVEAL.shift], // izquierda entra
      ['from', SIDE_REVEAL.shift], // derecha entra
      ['to', undefined], // pausa
      ['to', -SIDE_REVEAL.shift], // izquierda sale
      ['to', SIDE_REVEAL.shift], // derecha sale
    ])
    expect((steps[0]?.[1] as NodeList).length).toBe(2)
    expect(steps[2]?.[2]).toEqual({ duration: SIDE_REVEAL.hold })
    for (const [, , v] of steps.filter((s) => s[2]['x'] !== undefined)) {
      expect(v).toMatchObject({ opacity: 0, stagger: SIDE_REVEAL.stagger })
      expect(v).not.toHaveProperty('autoAlpha')
    }
  })

  it('desactivado (reduced-motion): textos fijos y visibles', () => {
    const timeline = vi.spyOn(gsap, 'timeline')
    render(<Harness enabled={false} />)
    expect(timeline).not.toHaveBeenCalled()
  })
})
