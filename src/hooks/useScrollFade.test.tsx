import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useRef } from 'react'
import { render } from '@testing-library/react'
import { gsap } from '@/lib/gsap'
import { SCROLL_FADE, useScrollFade } from './useScrollFade'

function Harness({ enabled }: { readonly enabled: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  useScrollFade(ref, enabled)
  return (
    <section>
      <div ref={ref}>claim</div>
    </section>
  )
}

type Vars = gsap.TweenVars & { scrollTrigger: ScrollTrigger.Vars }
const vars = (): Vars => vi.mocked(gsap.to).mock.calls[0]?.[1] as Vars

describe('useScrollFade', () => {
  beforeEach(() => vi.spyOn(gsap, 'to').mockReturnValue({} as gsap.core.Tween))
  afterEach(() => vi.restoreAllMocks())

  it('funde y eleva el bloque mientras su sección sale por arriba', () => {
    const { container } = render(<Harness enabled />)
    expect(vi.mocked(gsap.to).mock.calls[0]?.[0]).toBe(container.querySelector('div'))
    expect(vars()).toMatchObject({ opacity: 0, y: -SCROLL_FADE.lift, ease: 'none' })
    expect(vars().scrollTrigger).toMatchObject({
      trigger: container.querySelector('section'),
      start: 'top top',
      scrub: true,
    })
  })

  it('el recorrido es una fracción del alto de ventana (recalculado al redimensionar)', () => {
    render(<Harness enabled />)
    const end = vars().scrollTrigger.end as () => string
    expect(end()).toBe(`+=${window.innerHeight * SCROLL_FADE.distance}`)
    expect(vars().scrollTrigger.invalidateOnRefresh).toBe(true)
  })

  it('no anima visibility: el texto sigue en el árbol accesible', () => {
    render(<Harness enabled />)
    expect(vars()).not.toHaveProperty('autoAlpha')
    expect(vars()).not.toHaveProperty('visibility')
  })

  it('desactivado (reduced-motion) no crea animación', () => {
    render(<Harness enabled={false} />)
    expect(gsap.to).not.toHaveBeenCalled()
  })
})
