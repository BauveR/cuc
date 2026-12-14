import { describe, expect, it } from 'vitest'
import { ExitRun } from './exitRun'
import { RUNNER } from './runner.config'

const DT = 1 / 60

describe('ExitRun', () => {
  it('sin scroll: pose normal (de frente, visible, sin correr)', () => {
    const exit = new ExitRun()
    const pose = exit.step(0, DT)
    expect(pose).toEqual({ z: -0, away: 0, fade: 1, timeScale: 0 })
  })

  it('el progreso lleva al fondo y se gira de espaldas', () => {
    const exit = new ExitRun()
    let pose = exit.step(0, DT)
    for (let i = 1; i <= 30; i++) pose = exit.step(i / 60, DT)
    expect(pose.z).toBeCloseTo(-RUNNER.exit.depth * 0.5)
    expect(pose.away).toBeGreaterThan(0.9)
    expect(pose.timeScale).toBeGreaterThan(1) // corre mientras haces scroll
  })

  it('si el scroll se para, deja de correr; al final se desvanece', () => {
    const exit = new ExitRun()
    exit.step(0.5, DT)
    let pose = exit.step(0.5, DT)
    for (let i = 0; i < 60; i++) pose = exit.step(0.5, DT)
    expect(pose.timeScale).toBeLessThan(0.05)
    expect(pose.fade).toBe(1)
    expect(exit.step(0.9, DT).fade).toBeLessThan(0.5)
    expect(exit.step(1, DT).fade).toBe(0)
  })

  it('reversible: al volver a 0 regresa y se da la vuelta', () => {
    const exit = new ExitRun()
    for (let i = 0; i < 30; i++) exit.step(0.4, DT)
    let pose = exit.step(0, DT)
    for (let i = 0; i < 60; i++) pose = exit.step(0, DT)
    expect(pose.z).toBeCloseTo(0)
    expect(pose.away).toBeLessThan(0.01)
  })
})
