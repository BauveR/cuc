import { describe, expect, it } from 'vitest'
import { DAVID } from './david.config'
import { fovFor, sceneAt } from './timeline'

describe('sceneAt', () => {
  it('reparte el scroll como el vídeo: oficina 2,27 s y luego synthwave 2,52 s', () => {
    expect(sceneAt(0)).toEqual({ id: 'office', local: 0 })
    const cut = 2.27 / (2.27 + 2.52)
    expect(sceneAt(cut - 0.001).id).toBe('office')
    expect(sceneAt(cut + 0.001).id).toBe('synthwave')
    expect(sceneAt(cut / 2).local).toBeCloseTo(0.5)
    expect(sceneAt(1)).toEqual({ id: 'synthwave', local: 1 })
  })

  it('acota el progreso fuera de 0..1', () => {
    expect(sceneAt(-1)).toEqual({ id: 'office', local: 0 })
    expect(sceneAt(2)).toEqual({ id: 'synthwave', local: 1 })
  })
})

describe('fovFor', () => {
  it('en horizontal mantiene el campo del vídeo', () => {
    expect(fovFor(16 / 9, DAVID.vFov, 26)).toBe(DAVID.vFov)
  })

  it('en vertical lo abre para no cortar el busto', () => {
    const fov = fovFor(9 / 16, DAVID.vFov, 26)
    expect(fov).toBeGreaterThan(DAVID.vFov)
    const hFov = (2 * Math.atan(Math.tan((fov * Math.PI) / 360) * (9 / 16)) * 180) / Math.PI
    expect(hFov).toBeCloseTo(26)
  })
})
