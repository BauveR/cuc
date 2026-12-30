import { afterEach, describe, expect, it, vi } from 'vitest'
import { useRef } from 'react'
import { render } from '@testing-library/react'
import { ScrollTrigger, gsap } from '@/lib/gsap'
import { setMatchMedia } from '@/test/renderWithProviders'
import { ENTER, useEntrances } from './useEntrances'

function Harness() {
  const ref = useRef<HTMLDivElement>(null)
  useEntrances(ref)
  return (
    <div ref={ref}>
      <p data-entrance>antetítulo</p>
      <p data-entrance>entradilla</p>
      <p data-enter="start">entrada lateral (otro sistema)</p>
    </div>
  )
}

describe('useEntrances', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    setMatchMedia(() => false)
  })

  it('oculta los [data-entrance] y los hace entrar en cascada, una vez, con el ritmo de los títulos', () => {
    setMatchMedia((q) => q.includes('no-preference'))
    const batch = vi.spyOn(ScrollTrigger, 'batch').mockReturnValue([])
    const to = vi.spyOn(gsap, 'to').mockReturnValue({} as gsap.core.Tween)
    const { getByText } = render(<Harness />)
    expect(getByText('antetítulo').style.opacity).toBe('0')
    expect(getByText('entrada lateral (otro sistema)').style.opacity).toBe('') // no la toca
    const [items, vars] = batch.mock.calls[0] as unknown as [HTMLElement[], ScrollTrigger.BatchVars]
    expect(items.map((el) => el.textContent)).toEqual(['antetítulo', 'entradilla'])
    expect(vars).toMatchObject({ start: ENTER.start, once: true })
    vars.onEnter?.(items as never, [])
    expect(to).toHaveBeenCalledWith(items, expect.objectContaining({ opacity: 1, y: 0, stagger: ENTER.stagger }))
  })

  it('con reduced-motion no oculta ni anima nada', () => {
    const batch = vi.spyOn(ScrollTrigger, 'batch')
    const { getByText } = render(<Harness />)
    expect(batch).not.toHaveBeenCalled()
    expect(getByText('antetítulo').style.opacity).toBe('')
  })
})
