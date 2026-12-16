import { describe, expect, it } from 'vitest'
import { renderHook } from '@testing-library/react'
import { useWormInput } from './useWormInput'

const stage = () => {
  const el = document.createElement('div')
  el.getBoundingClientRect = () => ({ left: 0, top: 0, right: 200, bottom: 100, width: 200, height: 100 }) as DOMRect
  return { current: el }
}
const fire = (type: string, x: number, y: number, pointerType = 'mouse') => {
  const e = new MouseEvent(type, { clientX: x, clientY: y, button: 0, cancelable: true })
  Object.defineProperty(e, 'pointerType', { value: pointerType })
  window.dispatchEvent(e)
  return e
}

describe('useWormInput', () => {
  it('NDC sobre el lienzo; fuera, null', () => {
    const { result } = renderHook(() => useWormInput(stage(), true))
    fire('pointermove', 150, 25)
    expect(result.current.pointer).toEqual({ x: 0.5, y: 0.5 })
    fire('pointermove', 500, 25)
    expect(result.current.pointer).toBeNull()
  })

  it('solo coge (y evita seleccionar texto) si está encima; el táctil no coge', () => {
    const { result } = renderHook(() => useWormInput(stage(), true))
    fire('pointermove', 100, 50)
    expect(fire('pointerdown', 100, 50).defaultPrevented).toBe(false) // no está encima
    expect(result.current.pressed).toBe(false)
    result.current.hovering = true
    expect(fire('pointerdown', 100, 50, 'touch').defaultPrevented).toBe(false)
    expect(result.current.pressed).toBe(false)
    expect(fire('pointerdown', 100, 50).defaultPrevented).toBe(true)
    expect(result.current.pressed).toBe(true)
    fire('pointermove', 500, 50) // arrastrando fuera del lienzo: sigue
    expect(result.current.pointer?.x).toBeGreaterThan(1)
    fire('pointerup', 500, 50)
    expect(result.current.pressed).toBe(false)
  })

  it('desactivado, no escucha', () => {
    const { result } = renderHook(() => useWormInput(stage(), false))
    fire('pointermove', 100, 50)
    expect(result.current.pointer).toBeNull()
  })
})
