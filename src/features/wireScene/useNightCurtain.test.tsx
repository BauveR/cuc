import { afterEach, describe, expect, it, vi } from 'vitest'
import { useRef } from 'react'
import { render } from '@testing-library/react'
import { ScrollTrigger } from '@/lib/gsap'
import { setMatchMedia } from '@/test/renderWithProviders'
import { curtainMask, useNightCurtain } from './useNightCurtain'

function Harness() {
  const ref = useRef<HTMLDivElement>(null)
  useNightCurtain(ref)
  return (
    <>
      <div ref={ref} />
      <section data-tone="night">Planes</section>
      <section data-tone="night">Proceso</section>
      <section>Sectores</section>
    </>
  )
}

describe('curtainMask', () => {
  it('transparente hasta el borde de la sección (no tapa su contenido) y papel tras el degradado', () => {
    expect(curtainMask(500, 240)).toBe('linear-gradient(to bottom, transparent 500.0px, #000 740.0px)')
  })
})

describe('useNightCurtain', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    setMatchMedia(() => false)
  })

  it('una sola cortinilla: al salir de la última sección noche seguida, hasta donde acaba la noche', () => {
    setMatchMedia((q) => q.includes('no-preference'))
    const create = vi.spyOn(ScrollTrigger, 'create')
    render(<Harness />)
    expect(create).toHaveBeenCalledTimes(1)
    const vars = create.mock.calls[0]?.[0] as ScrollTrigger.StaticVars
    expect((vars.trigger as HTMLElement).textContent).toBe('Proceso')
    expect(vars).toMatchObject({ start: 'bottom bottom', end: 'bottom 40%' })
  })

  it('con reduced-motion no se usa', () => {
    const create = vi.spyOn(ScrollTrigger, 'create')
    render(<Harness />)
    expect(create).not.toHaveBeenCalled()
  })
})
