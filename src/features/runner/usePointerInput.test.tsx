import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, renderHook, screen } from '@testing-library/react'
import { usePointerInput, type RunnerInput } from './usePointerInput'

const RECT = { left: 0, top: 100, width: 1000, height: 500, right: 1000, bottom: 600, x: 0, y: 100 }

const setup = (enabled = true) => {
  render(
    <div data-testid="area">
      <a href="#x">cta</a>
      <p>texto</p>
    </div>,
  )
  const area = screen.getByTestId('area')
  vi.spyOn(area, 'getBoundingClientRect').mockReturnValue({ ...RECT, toJSON: () => RECT })
  const ref = { current: area }
  const { result } = renderHook(() => usePointerInput(ref, enabled))
  return { input: (): RunnerInput => result.current, getByText: (text: string) => screen.getByText(text) }
}

describe('usePointerInput', () => {
  it('traduce el puntero a coordenadas normalizadas del área', () => {
    const { input } = setup()
    fireEvent.pointerMove(window, { clientX: 750, clientY: 350 })
    expect(input().pointer).toEqual({ x: 0.5, y: 0 })
  })

  it('ignora el puntero fuera del hero (encima o debajo)', () => {
    const { input } = setup()
    fireEvent.pointerMove(window, { clientX: 500, clientY: 700 })
    expect(input().pointer).toBeNull()
  })

  it('clic en zona libre = salto; clic en un enlace no', () => {
    const { input, getByText } = setup()
    fireEvent.pointerDown(getByText('texto'), { clientX: 10, clientY: 200 })
    expect(input().jumps).toBe(1)
    fireEvent.pointerDown(getByText('cta'), { clientX: 10, clientY: 200 })
    expect(input().jumps).toBe(1)
  })

  it('desactivado (reduced-motion o fuera de pantalla): no escucha', () => {
    const { input } = setup(false)
    fireEvent.pointerMove(window, { clientX: 750, clientY: 350 })
    fireEvent.pointerDown(window, { clientX: 750, clientY: 350 })
    expect(input()).toEqual({ pointer: null, jumps: 0 })
  })
})
