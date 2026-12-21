import { afterEach, describe, expect, it, vi } from 'vitest'
import { useRef } from 'react'
import { act, render, screen } from '@testing-library/react'
import { useNearViewport } from './useNearViewport'

function Probe() {
  const ref = useRef<HTMLDivElement>(null)
  return <div ref={ref}>{String(useNearViewport(ref))}</div>
}

describe('useNearViewport', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('pasa a true al acercarse, con margen de una pantalla, y deja de observar', () => {
    let cb: IntersectionObserverCallback = () => undefined
    const disconnect = vi.fn()
    let options: IntersectionObserverInit | undefined
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(c: IntersectionObserverCallback, o?: IntersectionObserverInit) {
          cb = c
          options = o
        }
        observe = vi.fn()
        disconnect = disconnect
      },
    )
    render(<Probe />)
    expect(screen.getByText('false')).toBeInTheDocument()
    expect(options?.rootMargin).toBe('100% 0px')
    act(() => cb([{ isIntersecting: true } as IntersectionObserverEntry], {} as IntersectionObserver))
    expect(screen.getByText('true')).toBeInTheDocument()
    expect(disconnect).toHaveBeenCalled()
  })

  it('sin IntersectionObserver: true (mejor cargar que no mostrar nunca)', () => {
    vi.stubGlobal('IntersectionObserver', undefined)
    render(<Probe />)
    expect(screen.getByText('true')).toBeInTheDocument()
  })
})
