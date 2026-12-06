import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useRef } from 'react'
import { render } from '@testing-library/react'
import { gsap } from '@/lib/gsap'
import { REVEAL } from '@/components/RevealText/RevealText'
import { useDrawRules } from './useDrawRules'

function Harness({ enabled }: { readonly enabled: boolean }) {
  const ref = useRef<HTMLUListElement>(null)
  useDrawRules(ref, enabled)
  return (
    <ul ref={ref}>
      <li>
        <span data-rule />
      </li>
      <li>
        <span data-rule />
      </li>
    </ul>
  )
}

describe('useDrawRules', () => {
  beforeEach(() => vi.spyOn(gsap, 'fromTo').mockReturnValue({} as gsap.core.Tween))
  afterEach(() => vi.restoreAllMocks())

  it('dibuja cada filete de izquierda a derecha una sola vez al entrar', () => {
    const { container } = render(<Harness enabled />)
    const rules = container.querySelectorAll('[data-rule]')
    expect(gsap.fromTo).toHaveBeenCalledTimes(rules.length)
    const [target, from, to] = vi.mocked(gsap.fromTo).mock.calls[0] ?? []
    expect(target).toBe(rules[0])
    expect(from).toEqual({ scaleX: 0 })
    expect(to).toMatchObject({
      scaleX: 1,
      transformOrigin: 'left center',
      ease: REVEAL.ease,
      scrollTrigger: { trigger: rules[0], start: REVEAL.start, once: true },
    })
  })

  it('desactivado (reduced-motion): los filetes quedan dibujados', () => {
    render(<Harness enabled={false} />)
    expect(gsap.fromTo).not.toHaveBeenCalled()
  })
})
