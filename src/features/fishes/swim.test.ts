import { describe, expect, it } from 'vitest'
import { FISHES, SWIM } from './fishes.config'
import { fishPose, fishWidth } from './swim'

const norm = (deg: number) => ((deg % 360) + 360) % 360

describe('peces en círculo', () => {
  it('cada pez está sobre el círculo y repartido a 360/n del anterior', () => {
    const side = 500
    const poses = FISHES.map((fish, i) => fishPose(fish, i, 0.3, side))
    for (const { x, y } of poses) expect(Math.hypot(x, y)).toBeCloseTo(SWIM.radius * side)
    const angles = poses.map(({ x, y }) => norm((Math.atan2(y, x) * 180) / Math.PI))
    expect(norm((angles[1] ?? 0) - (angles[0] ?? 0))).toBeCloseTo(360 / FISHES.length)
  })

  it('al terminar la sección han dado las vueltas configuradas (misma posición si son enteras)', () => {
    const [fish] = FISHES
    if (!fish) throw new Error('sin peces')
    const start = fishPose(fish, 0, 0, 400)
    const end = fishPose(fish, 0, 1, 400)
    expect(end.x).toBeCloseTo(start.x)
    expect(end.y).toBeCloseTo(start.y)
  })

  it('la cabeza apunta hacia donde nada (tangente en sentido horario), salvo el coleteo', () => {
    FISHES.forEach((fish, i) => {
      const p = 0
      const pose = fishPose(fish, i, p, 400)
      const head = fish.mirror ? 180 - fish.head : fish.head
      const angle = SWIM.start + (360 * i) / FISHES.length
      const facing = norm(head + pose.rotation)
      expect(Math.abs(norm(facing - (angle + 90) + 180) - 180)).toBeLessThanOrEqual(SWIM.wobble.degrees)
    })
  })

  it('el pez más grande mide SWIM.size y los demás, a escala', () => {
    const widths = FISHES.map(fishWidth)
    expect(Math.max(...widths)).toBeCloseTo(SWIM.size)
    expect(Math.min(...widths)).toBeGreaterThan(0)
  })
})
