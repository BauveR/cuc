import { afterEach, describe, expect, it, vi } from 'vitest'
import { useRef } from 'react'
import { render } from '@testing-library/react'
import { gsap } from '@/lib/gsap'
import { setMatchMedia } from '@/test/renderWithProviders'
import { ENTRANCE, useSideEntrance } from './useSideEntrance'

function Harness() {
  const ref = useRef<HTMLDivElement>(null)
  useSideEntrance(ref)
  return (
    <div ref={ref}>
      <p data-enter="start">izquierda</p>
      <p data-enter="end">derecha</p>
      <p data-enter="up">abajo</p>
      <p>quieto</p>
    </div>
  )
}

describe('useSideEntrance', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    setMatchMedia(() => false)
  })

  it('cada elemento entra desde su lado, ligado al scroll', () => {
    setMatchMedia((q) => q.includes('no-preference'))
    const fromTo = vi.spyOn(gsap, 'fromTo').mockReturnValue({} as gsap.core.Tween)
    render(<Harness />)
    expect(fromTo).toHaveBeenCalledTimes(3)
    const [[left, leftFrom, leftTo], [right, rightFrom]] = fromTo.mock.calls as unknown as [
      [HTMLElement, gsap.TweenVars, gsap.TweenVars],
      [HTMLElement, gsap.TweenVars],
    ]
    expect(left.textContent).toBe('izquierda')
    expect(leftFrom).toEqual({ opacity: 0, xPercent: -ENTRANCE.shift })
    expect(right.textContent).toBe('derecha')
    expect(rightFrom).toEqual({ opacity: 0, xPercent: ENTRANCE.shift })
    expect(leftTo.scrollTrigger).toMatchObject({ start: ENTRANCE.start, end: ENTRANCE.end, scrub: true })
    expect((leftTo.scrollTrigger as ScrollTrigger.Vars).trigger).toBe(left)
  })

  it('"up" sube desde abajo y completa antes (uno tras otro)', () => {
    setMatchMedia((q) => q.includes('no-preference'))
    const fromTo = vi.spyOn(gsap, 'fromTo').mockReturnValue({} as gsap.core.Tween)
    render(<Harness />)
    const [el, from, to] = fromTo.mock.calls[2] as unknown as [HTMLElement, gsap.TweenVars, gsap.TweenVars]
    expect(el.textContent).toBe('abajo')
    expect(from).toEqual({ opacity: 0, y: ENTRANCE.rise })
    expect(to).toMatchObject({ opacity: 1, y: 0 })
    expect(to.scrollTrigger).toMatchObject({ end: ENTRANCE.endUp })
  })

  it('con reduced-motion no anima', () => {
    const fromTo = vi.spyOn(gsap, 'fromTo')
    render(<Harness />)
    expect(fromTo).not.toHaveBeenCalled()
  })
})
