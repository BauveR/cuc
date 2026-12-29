import { describe, expect, it } from 'vitest'
import { RunnerMotion, type RunnerPose } from './motion'
import { RUNNER } from './runner.config'
import { Spring } from './spring'

const run = (motion: RunnerMotion, seconds: number, dt = 1 / 60): RunnerPose => {
  let pose = motion.step(0)
  for (let t = 0; t < seconds; t += dt) pose = motion.step(dt)
  return pose
}

describe('Spring', () => {
  it('converge al objetivo rebotando', () => {
    const spring = new Spring(260, 9)
    let max = 0
    for (let i = 0; i < 240; i++) max = Math.max(max, spring.step(1, 1 / 60))
    expect(max).toBeGreaterThan(1) // se pasa un poco: gelatina
    expect(spring.x).toBeCloseTo(1, 2)
  })
})

describe('RunnerMotion', () => {
  it('empieza quieto a la derecha y respira', () => {
    const motion = new RunnerMotion()
    const poses = Array.from({ length: 60 }, () => motion.step(1 / 60))
    expect(poses.at(-1)?.x).toBe(RUNNER.startX)
    expect(poses.at(-1)?.timeScale).toBe(0)
    const scales = poses.map((p) => p.scaleY)
    expect(Math.max(...scales) - Math.min(...scales)).toBeGreaterThan(0.005)
  })

  it('persigue el objetivo sin pasar de la velocidad máxima y mira hacia él', () => {
    const motion = new RunnerMotion()
    motion.targetX = -3
    const pose = run(motion, 0.5)
    expect(pose.x).toBeCloseTo(RUNNER.startX - RUNNER.speed * 0.5, 1)
    expect(pose.rotY).toBeLessThan(-1) // ≈ −π/2: corre hacia la izquierda
    expect(pose.timeScale).toBeGreaterThan(1)
  })

  it('llega, se para y vuelve de frente', () => {
    const motion = new RunnerMotion()
    motion.targetX = 0
    const pose = run(motion, 3)
    expect(pose.x).toBeCloseTo(0, 1)
    expect(Math.abs(pose.rotY)).toBeLessThan(0.05)
    expect(pose.timeScale).toBeLessThan(0.05)
  })

  it('salta con impulso retardado, cae y se aplasta; sin doble salto en el aire', () => {
    const motion = new RunnerMotion()
    motion.jump()
    expect(motion.step(RUNNER.jump.delay / 2).y).toBe(0) // aún cogiendo impulso
    let peak = 0
    for (let i = 0; i < 20; i++) peak = Math.max(peak, motion.step(1 / 60).y)
    expect(peak).toBeGreaterThan(0.2)
    motion.jump() // ignorado: ya está en el aire
    let landed = motion.step(1 / 60)
    for (let i = 0; i < 120 && landed.y > 0; i++) landed = motion.step(1 / 60)
    expect(landed.y).toBe(0)
    expect(motion.step(1 / 60).scaleY).toBeLessThan(1) // ¡splat!
  })

  it('aplastar/estirar conserva el volumen', () => {
    const motion = new RunnerMotion()
    motion.jump()
    const pose = run(motion, 0.3)
    expect(pose.scaleY * pose.scaleXZ ** 2).toBeCloseTo(1, 5)
  })

  it('con dt = 0 (reduced-motion) la pose no cambia', () => {
    const motion = new RunnerMotion()
    motion.targetX = -2
    const a = motion.step(0)
    expect(motion.step(0)).toEqual(a)
  })

  it('se posa sin rebote: en el suelo, en su sitio, solo se aplasta un poco', () => {
    const motion = new RunnerMotion()
    motion.land(0.4, -0.2)
    let pose = motion.step(1 / 60)
    let minScale = pose.scaleY
    for (let i = 0; i < 60; i++) {
      pose = motion.step(1 / 60)
      minScale = Math.min(minScale, pose.scaleY)
      expect(pose.y).toBe(0) // nunca sale del suelo
    }
    expect(pose.x).toBeCloseTo(0.4)
    expect(minScale).toBeLessThan(1) // las rodillas absorben
    expect(minScale).toBeGreaterThan(0.8)
  })
})
