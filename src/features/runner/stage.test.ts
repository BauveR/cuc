import { describe, expect, it, vi } from 'vitest'
import { PerspectiveCamera, Vector3 } from 'three'
import { RUNNER } from './runner.config'
import { findSection, groundNdc, readDrop, readHero, scrollProgress } from './stage'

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

describe('salida del hero', () => {
  it('progreso entre dos fracciones scrolleadas', () => {
    expect(scrollProgress(el(100, 1000), 0.1, 0.5)).toBe(0) // aún no ha subido
    expect(scrollProgress(el(-300, 1000), 0.1, 0.5)).toBeCloseTo(0.5)
    expect(scrollProgress(el(-900, 1000), 0.1, 0.5)).toBe(1)
    expect(scrollProgress(null, 0.1, 0.5)).toBe(0)
  })

  it('el suelo se queda quieto desde el inicio de la salida', () => {
    const stage = el(0, 1000)
    const exit = { start: 0.1, end: 0.5 }
    const atStart = readHero(el(-100, 1000), stage, 0.5, exit)
    const later = readHero(el(-400, 1000), stage, 0.5, exit)
    expect(later.ground).toBeCloseTo(atStart.ground)
    expect(later.exit).toBeCloseTo(0.75)
    expect(readHero(el(-50, 1000), stage, 0.5, exit).ground).toBeLessThan(atStart.ground)
  })

  it('sin animación el suelo no se fija: sigue al hero', () => {
    const stage = el(0, 1000)
    const exit = { start: 0.1, end: 0.5 }
    const atStart = readHero(el(-100, 1000), stage, 0.5, exit, false)
    expect(readHero(el(-400, 1000), stage, 0.5, exit, false).ground).toBeGreaterThan(atStart.ground)
  })
})

describe('readDrop', () => {
  it('activa cuando su borde superior pasa activeAt; suelo en el anchor', () => {
    const stage = el(0, 1000)
    expect(readDrop(el(300, 3000), null, stage, 0.5, 0.15).active).toBe(false)
    const read = readDrop(el(100, 3000), el(200, 600), stage, 0.5, 0.15)
    expect(read.active).toBe(true)
    expect(read.ground).toBeCloseTo(1 - (500 / 1000) * 2) // 200 + 600 × 0.5
  })

  it('inactiva si ya salió por arriba o falta algo', () => {
    expect(readDrop(el(-3100, 3000), null, el(0, 1000), 0.5, 0.15).active).toBe(false)
    expect(readDrop(null, null, el(0, 1000), 0.5, 0.15)).toEqual({ ground: -1, active: false })
  })
})

describe('findSection', () => {
  it('busca la sección por id', () => {
    const section = document.body.appendChild(Object.assign(document.createElement('section'), { id: 'inicio' }))
    expect(findSection('inicio')).toBe(section)
    expect(findSection('nada')).toBeNull()
  })
})
