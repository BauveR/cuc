import { afterEach, describe, expect, it } from 'vitest'
import { useRef } from 'react'
import { render } from '@testing-library/react'
import { setMatchMedia } from '@/test/renderWithProviders'
import { WIDTH_VAR, useWidthFromHeight } from './useWidthFromHeight'

const QUERY = '(min-width: 1024px)'

function Harness() {
  const source = useRef<HTMLDivElement>(null)
  const target = useRef<HTMLDivElement>(null)
  useWidthFromHeight(source, target, 0.75, QUERY)
  return (
    <>
      <div ref={target} data-testid="target" />
      <div ref={source} />
    </>
  )
}

describe('useWidthFromHeight', () => {
  afterEach(() => setMatchMedia(() => false))

  it('en escritorio, el ancho sale del alto de la columna vecina y la proporción', () => {
    setMatchMedia((q) => q === QUERY)
    Object.defineProperty(HTMLElement.prototype, 'offsetHeight', { configurable: true, get: () => 800 })
    const { getByTestId } = render(<Harness />)
    expect(getByTestId('target').style.getPropertyValue(WIDTH_VAR)).toBe('600.0px')
    Reflect.deleteProperty(HTMLElement.prototype, 'offsetHeight')
  })

  it('fuera de escritorio no fija ningún ancho', () => {
    const { getByTestId } = render(<Harness />)
    expect(getByTestId('target').style.getPropertyValue(WIDTH_VAR)).toBe('')
  })
})
