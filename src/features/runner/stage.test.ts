import { describe, expect, it, vi } from 'vitest'
import { PerspectiveCamera, Vector3 } from 'three'
import { RUNNER } from './runner.config'
import { centerNdc, findSection, groundNdc, readDrop, readHero } from './stage'

const el = (top: number, height: number): Element => {
  const div = document.createElement('div')
  const r = { left: 0, top, width: 1000, height, right: 1000, bottom: top + height, x: 0, y: top }
  vi.spyOn(div, 'getBoundingClientRect').mockReturnValue({ ...r, toJSON: () => r })
  return div
}

describe('groundNdc', () => {
  it('línea de la sección en NDC del lienzo (1 arriba, −1 abajo)', () => {
    const stage = el(0, 800)
    expect(groundNdc(el(0, 800), stage, 0.5)).toBeCloseTo(0)
    expect(groundNdc(el(0, 800), stage, 0.75)).toBeCloseTo(-0.5)
  })

  it('sigue al scroll: si la sección sube, la línea sube', () => {
    const stage = el(0, 800)
    expect(groundNdc(el(-400, 800), stage, 0.5)).toBeCloseTo(1)
  })

  it('sin sección usa el propio lienzo; sin lienzo, solo el ratio', () => {
    expect(groundNdc(null, el(0, 800), 0.25)).toBeCloseTo(0.5)
    expect(groundNdc(null, null, 0.25)).toBeCloseTo(0.5)
  })

  it('el suelo del hero coincide con y = 0 de la cámara del config', () => {
    const { fov, position, target } = RUNNER.camera
    const camera = new PerspectiveCamera(fov, 1, 0.1, 100)
    camera.position.set(position[0], position[1], position[2])
    camera.lookAt(target[0], target[1], target[2])
    camera.updateMatrixWorld()
    const origin = new Vector3(0, 0, 0).project(camera)
    expect(1 - RUNNER.hero.ground * 2).toBeCloseTo(origin.y, 2)
  })
})

describe('readHero', () => {
  it('reposo y bordes siguen al hero como contenido; siempre disponible', () => {
    const stage = el(0, 1000)
    const atTop = readHero(el(0, 1000), stage, 0.5)
    expect(atTop).toMatchObject({ x: null, top: 1, bottom: -1, active: true })
    expect(atTop.ground).toBeCloseTo(0)
    expect(readHero(el(-400, 1000), stage, 0.5).ground).toBeGreaterThan(atTop.ground)
  })
})

describe('centerNdc', () => {
  it('centro horizontal del elemento en NDC del lienzo', () => {
    const stage = el(0, 1000) // 1000 de ancho
    const box = el(0, 100)
    expect(centerNdc(box, stage)).toBeCloseTo(0) // 0…1000 → centro 500
    expect(centerNdc(null, stage)).toBe(0)
  })
})

describe('readDrop', () => {
  it('activa cuando su borde superior pasa activeAt; suelo en el anchor', () => {
    const stage = el(0, 1000)
    expect(readDrop(el(300, 3000), null, stage, 0.5, 0.15).active).toBe(false)
    const read = readDrop(el(100, 3000), el(200, 600), stage, 0.5, 0.15)
    expect(read.active).toBe(true)
    expect(read.ground).toBeCloseTo(1 - (500 / 1000) * 2) // 200 + 600 × 0.5
    expect(read.x).toBeCloseTo(0) // anchor centrado en el lienzo
    expect(read.top).toBeCloseTo(0.8) // borde superior de la sección (100 px)
  })

  it('inactiva si ya salió por arriba o falta algo', () => {
    expect(readDrop(el(-3100, 3000), null, el(0, 1000), 0.5, 0.15).active).toBe(false)
    expect(readDrop(null, null, el(0, 1000), 0.5, 0.15)).toEqual({ x: 0, ground: -1, top: -1, bottom: -1, active: false })
  })
})

describe('findSection', () => {
  it('busca la sección por id', () => {
    const section = document.body.appendChild(Object.assign(document.createElement('section'), { id: 'inicio' }))
    expect(findSection('inicio')).toBe(section)
    expect(findSection('nada')).toBeNull()
  })
})
