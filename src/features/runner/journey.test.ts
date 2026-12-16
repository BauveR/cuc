import { describe, expect, it } from 'vitest'
import { Journey, type JourneyInput } from './journey'
import { RUNNER } from './runner.config'

const DT = 1 / 60
const base: JourneyInput = { exit: 0, active: false, ceiling: 3, height: 0, heroAbove: 2, heroInView: true }
const { dropSize, flyTime, plop } = RUNNER.journey

/** Lleva el viaje hasta aterrizado en la sección de destino. */
const landed = () => {
  const j = new Journey()
  j.step({ ...base, exit: 1, active: true }, DT)
  j.step({ ...base, exit: 1, active: true, height: 0 }, DT)
  return j
}

describe('Journey', () => {
  it('se queda en el hero mientras no termina la salida o el destino no está listo', () => {
    const j = new Journey()
    expect(j.step({ ...base, exit: 0.5, active: true }, DT).phase).toBe('hero')
    expect(j.step({ ...base, exit: 1, active: false }, DT)).toMatchObject({ phase: 'hero', runOut: true })
  })

  it('al terminar la salida con el destino listo, cae desde arriba y aterriza', () => {
    const j = new Journey()
    expect(j.step({ ...base, exit: 1, active: true }, DT)).toMatchObject({ phase: 'drop', dropFrom: 3, flyK: 0 })
    expect(j.step({ ...base, exit: 1, active: true, height: 1.5 }, DT)).toMatchObject({ phase: 'drop', dropFrom: null })
    expect(j.step({ ...base, exit: 1, active: true, height: 0 }, DT).phase).toBe('stop')
  })

  it('al volver a subir vuela al suelo del hero sin saltos, creciendo, y se posa con un plop', () => {
    const j = landed()
    expect(j.step({ ...base, exit: 1 }, DT)).toMatchObject({ phase: 'fly', dropFrom: 0, flyK: 0 })
    let step = j.step({ ...base, exit: 1 }, DT)
    let prev = step
    for (let i = 0; i < flyTime * 60 + 5 && step.phase === 'fly'; i++) {
      expect(step.flyK).toBeGreaterThanOrEqual(prev.flyK)
      expect(step.flyV).toBeGreaterThanOrEqual(0) // sube: brazos colgando
      expect(step.size).toBeGreaterThanOrEqual(prev.size)
      prev = step
      step = j.step({ ...base, exit: 1 }, DT)
    }
    expect(prev.flyK).toBeGreaterThan(0.95)
    expect(step).toMatchObject({ phase: 'hero', dropFrom: plop, runOut: false })
    expect(step.size).toBeCloseTo(1, 2)
  })

  it('tras volver no corre al fondo hasta que el hero vuelve arriba del todo', () => {
    const j = landed()
    for (let i = 0; i < 120; i++) j.step({ ...base, exit: 1 }, DT)
    expect(j.step({ ...base, exit: 0.4 }, DT).runOut).toBe(false)
    expect(j.step({ ...base, exit: 0 }, DT).runOut).toBe(true)
    expect(j.step({ ...base, exit: 0.4 }, DT).runOut).toBe(true)
  })

  it('al subir espera en la sección hasta que se ve el suelo del hero', () => {
    const j = landed()
    for (let i = 0; i < 30; i++) expect(j.step({ ...base, exit: 1, heroInView: false }, DT).phase).toBe('stop')
    expect(j.step({ ...base, exit: 1 }, DT).phase).toBe('fly')
  })

  it('si vuelve a bajar en pleno vuelo, cae desde donde estaba', () => {
    const j = landed()
    for (let i = 0; i < 40; i++) j.step({ ...base, exit: 1 }, DT)
    const back = j.step({ ...base, exit: 1, active: true }, DT)
    expect(back.phase).toBe('drop')
    expect(back.dropFrom).toBeGreaterThan(0)
    expect(back.dropFrom).toBeLessThanOrEqual(2)
  })

  it('sin animación (dt = 0) va directo al estado final', () => {
    const j = new Journey()
    expect(j.step({ ...base, exit: 1, active: true }, 0)).toMatchObject({ phase: 'stop', dropFrom: 0, size: dropSize })
    expect(j.step({ ...base, exit: 1 }, 0).phase).toBe('fly')
    expect(j.step({ ...base, exit: 1 }, 0)).toMatchObject({ phase: 'hero', dropFrom: 0, size: 1 })
  })

  it('encoge al caer (≈ dropSize al aterrizar)', () => {
    const j = new Journey()
    expect(j.step(base, DT).size).toBe(1)
    let step = j.step({ ...base, exit: 1, active: true }, DT)
    expect(step.size).toBeLessThan(1)
    for (let i = 0; i < 50; i++) step = j.step({ ...base, exit: 1, active: true, height: 1 }, DT) // ~0.85 s de caída
    expect(step.size).toBeCloseTo(dropSize, 1)
  })
})
