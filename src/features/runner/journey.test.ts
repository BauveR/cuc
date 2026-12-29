import { describe, expect, it } from 'vitest'
import { Journey, type JourneyInput } from './journey'
import { RUNNER } from './runner.config'

const DT = 1 / 60
const base: JourneyInput = { active: false, heroInView: true, arrived: false }
const { dropSize } = RUNNER.journey

describe('Journey', () => {
  it('se queda en el hero mientras el destino no está en su sitio (sin correr al fondo)', () => {
    const j = new Journey()
    expect(j.step(base, DT)).toMatchObject({ phase: 'hero', entered: false, size: 1 })
  })

  it('entra flotando en cuanto el destino está en su sitio y encoge poco a poco', () => {
    const j = new Journey()
    expect(j.step({ ...base, active: true }, DT)).toMatchObject({ phase: 'float', entered: true })
    let size = 1
    for (let i = 0; i < 120; i++) size = j.step({ ...base, active: true }, DT).size
    expect(size).toBeCloseTo(dropSize, 2)
    expect(j.step({ ...base, active: true }, DT).entered).toBe(false)
  })

  it('sigue flotando si sale del destino sin que se vea el hero', () => {
    const j = new Journey()
    j.step({ ...base, active: true }, DT)
    expect(j.step({ ...base, heroInView: false }, DT).phase).toBe('float')
  })

  it('vuelve al hero cuando se ve su suelo, crece y se posa al llegar', () => {
    const j = new Journey()
    j.step({ ...base, active: true }, DT)
    expect(j.step(base, DT).phase).toBe('fly')
    expect(j.step(base, DT)).toMatchObject({ phase: 'fly', landed: false })
    expect(j.step({ ...base, arrived: true }, DT)).toMatchObject({ phase: 'hero', landed: true })
  })

  it('si el destino vuelve a estar en su sitio a medio vuelo, sigue flotando (sin volver a entrar)', () => {
    const j = new Journey()
    j.step({ ...base, active: true }, DT)
    j.step(base, DT)
    expect(j.step({ ...base, active: true }, DT)).toMatchObject({ phase: 'float', entered: false })
  })

  it('sin animación (dt = 0) salta al estado final', () => {
    const j = new Journey()
    expect(j.step({ ...base, active: true }, 0)).toMatchObject({ phase: 'float', size: dropSize })
    j.step(base, 0)
    expect(j.step(base, 0)).toMatchObject({ phase: 'hero', landed: true, size: 1 })
  })
})
