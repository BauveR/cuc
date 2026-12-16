import { describe, expect, it } from 'vitest'
import { Journey, type JourneyInput } from './journey'

const DT = 1 / 60
const base: JourneyInput = { exit: 0, active: false, ceiling: 3, height: 0 }

describe('Journey', () => {
  it('se queda en el hero mientras no termina la salida o el destino no está listo', () => {
    const j = new Journey()
    expect(j.step({ ...base, exit: 0.5, active: true }, DT).phase).toBe('hero')
    expect(j.step({ ...base, exit: 1, active: false }, DT).phase).toBe('hero')
  })

  it('al terminar la salida con el destino listo, cae desde arriba y aterriza', () => {
    const j = new Journey()
    const enter = j.step({ ...base, exit: 1, active: true }, DT)
    expect(enter).toEqual({ phase: 'drop', dropFrom: 3, flyY: 0, flyV: 0 })
    expect(j.step({ ...base, exit: 1, active: true, height: 1.5 }, DT)).toMatchObject({ phase: 'drop', dropFrom: null })
    expect(j.step({ ...base, exit: 1, active: true, height: 0 }, DT).phase).toBe('stop')
  })

  it('al volver a subir sale volando y reaparece en el hero', () => {
    const j = new Journey()
    j.step({ ...base, exit: 1, active: true }, DT)
    j.step({ ...base, exit: 1, active: true, height: 0 }, DT)
    expect(j.step({ ...base, exit: 1 }, DT).phase).toBe('fly')
    let step = j.step({ ...base, exit: 1 }, DT)
    expect(step.flyY).toBeGreaterThan(0)
    expect(step.flyV).toBeGreaterThan(0)
    for (let i = 0; i < 120 && step.phase === 'fly'; i++) step = j.step({ ...base, exit: 1 }, DT)
    expect(step).toEqual({ phase: 'hero', dropFrom: null, flyY: 0, flyV: 0 })
  })

  it('si vuelve a bajar en pleno vuelo, cae desde donde estaba', () => {
    const j = new Journey()
    j.step({ ...base, exit: 1, active: true }, DT)
    j.step({ ...base, exit: 1, active: true, height: 0 }, DT)
    j.step({ ...base, exit: 1 }, DT)
    for (let i = 0; i < 10; i++) j.step({ ...base, exit: 1 }, DT)
    const back = j.step({ ...base, exit: 1, active: true }, DT)
    expect(back.phase).toBe('drop')
    expect(back.dropFrom).toBeGreaterThan(0)
    expect(back.dropFrom).toBeLessThanOrEqual(3)
  })

  it('sin animación (dt = 0) va directo al estado final', () => {
    const j = new Journey()
    expect(j.step({ ...base, exit: 1, active: true }, 0)).toEqual({ phase: 'stop', dropFrom: 0, flyY: 0, flyV: 0 })
    expect(j.step({ ...base, exit: 1 }, 0).phase).toBe('fly')
    expect(j.step({ ...base, exit: 1 }, 0).phase).toBe('hero')
  })
})
