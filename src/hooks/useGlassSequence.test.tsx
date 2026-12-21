import { afterEach, describe, expect, it, vi } from 'vitest'
import { useRef } from 'react'
import { render } from '@testing-library/react'
import { gsap } from '@/lib/gsap'
import { setMatchMedia } from '@/test/renderWithProviders'
import { SEQUENCE, useGlassSequence } from './useGlassSequence'

function Harness() {
  const ref = useRef<HTMLDivElement>(null)
  useGlassSequence(ref)
  return (
    <section data-scrub-track>
      <div ref={ref}>
        <p data-glass>uno</p>
        <p data-glass>dos</p>
        <p data-glass>tres</p>
      </div>
    </section>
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

const summary = (calls: Call[]) =>
  calls.map(([kind, el, , , pos]) => [kind, el instanceof HTMLElement ? el.textContent : 'pausa', pos ?? null])

describe('useGlassSequence', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    setMatchMedia(() => false)
  })

  it('pantalla ancha: se acumulan en orden, ligadas a la pista del vídeo', () => {
    setMatchMedia((q) => q.includes('min-width: 1024px'))
    const calls: Call[] = []
    const timeline = vi.spyOn(gsap, 'timeline').mockReturnValue(fakeTimeline(calls))
    const { container } = render(<Harness />)
    expect(timeline.mock.calls[0]?.[0]).toMatchObject({
      scrollTrigger: { start: 'top center', end: 'bottom bottom', scrub: true },
    })
    expect(timeline.mock.calls[0]?.[0]?.scrollTrigger).toHaveProperty('trigger', container.firstElementChild)
    expect(summary(calls)).toEqual([
      ['fromTo', 'uno', 0],
      ['fromTo', 'dos', SEQUENCE.gap],
      ['fromTo', 'tres', 2 * SEQUENCE.gap],
      ['to', 'pausa', null],
    ])
    expect(calls[0]?.[2]).toEqual({ opacity: 0, y: SEQUENCE.rise })
  })

  it('móvil/tablet: se relevan (sale la anterior, entra la siguiente)', () => {
    setMatchMedia((q) => q.includes('max-width: 1023.98px'))
    const calls: Call[] = []
    vi.spyOn(gsap, 'timeline').mockReturnValue(fakeTimeline(calls))
    render(<Harness />)
    expect(summary(calls).map(([k, t]) => [k, t])).toEqual([
      ['fromTo', 'uno'],
      ['to', 'uno'],
      ['fromTo', 'dos'],
      ['to', 'dos'],
      ['fromTo', 'tres'],
      ['to', 'pausa'],
    ])
  })

  it('con reduced-motion no anima: todo visible', () => {
    const timeline = vi.spyOn(gsap, 'timeline')
    render(<Harness />)
    expect(timeline).not.toHaveBeenCalled()
  })
})
