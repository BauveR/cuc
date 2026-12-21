import { useRef } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { act, render, screen } from '@testing-library/react'
import { useInViewport } from './useInViewport'

function Probe() {
  const ref = useRef<HTMLDivElement>(null)
  return <div ref={ref}>{String(useInViewport(ref))}</div>
}

describe('useInViewport', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('sigue la entrada y la salida del viewport', () => {
    let notify: (entries: { isIntersecting: boolean }[]) => void = () => {}
    const disconnect = vi.fn()
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(cb: typeof notify) {
          notify = cb
        }
        observe() {}
        disconnect = disconnect
      },
    )
    const { unmount } = render(<Probe />)
    expect(screen.getByText('false')).toBeInTheDocument()
    act(() => notify([{ isIntersecting: true }]))
    expect(screen.getByText('true')).toBeInTheDocument()
    act(() => notify([{ isIntersecting: false }]))
    expect(screen.getByText('false')).toBeInTheDocument()
    unmount()
    expect(disconnect).toHaveBeenCalled()
  })

  it('sin IntersectionObserver: true (mejor animar que no mostrar)', () => {
    vi.stubGlobal('IntersectionObserver', undefined)
    render(<Probe />)
    expect(screen.getByText('true')).toBeInTheDocument()
  })
})
