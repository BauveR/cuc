import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, renderHook, screen } from '@testing-library/react'
import { usePointerInput, type RunnerInput } from './usePointerInput'

type Box = Omit<DOMRect, 'toJSON'>
const box = (top: number, height: number): Box => ({ left: 0, top, width: 1000, height, right: 1000, bottom: top + height, x: 0, y: top })
const STAGE = box(0, 800)
const ZONE = box(100, 500)
const mockRect = (el: HTMLElement, r: Box) => vi.spyOn(el, 'getBoundingClientRect').mockReturnValue({ ...r, toJSON: () => r })

const setup = (enabled = true) => {
  render(
    <>
      <div data-testid="stage" />
      <div data-testid="zone">
        <a href="#x">cta</a>
        <p>texto</p>
      </div>
    </>,
  )
  const stage = { current: screen.getByTestId('stage') }
  const zone = { current: screen.getByTestId('zone') }
  const zones = [zone, { current: null }]
  mockRect(stage.current, STAGE)
  mockRect(zone.current, ZONE)
  const { result } = renderHook(() => usePointerInput(stage, zones, enabled))
  return { input: (): RunnerInput => result.current, getByText: (text: string) => screen.getByText(text) }
}

describe('usePointerInput', () => {
  it('traduce el puntero a coordenadas normalizadas del lienzo', () => {
    const { input } = setup()
    fireEvent.pointerMove(window, { clientX: 750, clientY: 400 })
    expect(input().pointer).toEqual({ x: 0.5, y: 0 })
  })

  it('ignora el puntero fuera de su sección (encima o debajo)', () => {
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
