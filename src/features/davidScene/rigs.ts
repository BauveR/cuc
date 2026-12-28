import { Color, DirectionalLight, HemisphereLight, MathUtils, PointLight, type Object3D, type PerspectiveCamera } from 'three'
import type { ShaderMaterial, Mesh, SphereGeometry } from 'three'
import { DAVID } from './david.config'

type Vec3 = readonly [number, number, number]
type Sky = Mesh<SphereGeometry, ShaderMaterial>

/** Luces y movimiento de cámara de una escena; `update` recibe 0..1 ya acotado. */
export interface Rig {
  readonly lights: readonly Object3D[]
  readonly update: (progress: number) => void
}

const ease = (t: number): number => 0.5 - 0.5 * Math.cos(Math.PI * t)

const sun = (hex: string, intensity: number, [x, y, z]: Vec3, shadow = false): DirectionalLight => {
  const light = new DirectionalLight(hex, intensity)
  light.position.set(x, y, z)
  if (shadow) {
    light.castShadow = true
    light.shadow.mapSize.set(2048, 2048)
    const cam = light.shadow.camera
    cam.left = cam.bottom = -7
    cam.right = cam.top = 7
    cam.far = 30
    light.shadow.normalBias = 0.03
  }
  return light
}

/** Oficina: luz cian con sombra, contraluz rosa y órbita de 40° alrededor del busto. */
export const officeRig = (camera: PerspectiveCamera): Rig => ({
  lights: [
    sun('#35c8d8', 2.6, [-8, 6, 6], true),
    sun('#ff3f80', 3.4, [9, 4, -3]),
    new HemisphereLight('#b9a6d6', '#7a6a8c', 0.9),
  ],
  update: (p) => {
    const a = MathUtils.degToRad(-20 + 40 * p)
    camera.position.set(10.2 * Math.sin(a), 0.95, 10.2 * Math.cos(a))
    camera.rotation.set(MathUtils.degToRad(7.4), a, 0, 'YXZ')
  },
})

const point = (hex: string, intensity: number, distance: number, [x, y, z]: Vec3): PointLight => {
  const light = new PointLight(hex, intensity, distance)
  light.position.set(x, y, z)
  return light
}

/** Cielo synthwave en cuatro tramos: de naranja a casi negro. [arriba, abajo] */
const SYNTH_STOPS = [
  ['#a26a42', '#9c4a34'],
  ['#4d2430', '#6b2c30'],
  ['#170c22', '#28122a'],
  ['#0b081c', '#0e0a20'],
].map(([top, bottom]) => [new Color(top), new Color(bottom)] as const)

/** Synthwave: la cámara retrocede y sube mientras el cielo se apaga. */
export const synthRig = (camera: PerspectiveCamera, sky: Sky): Rig => {
  const { top, bottom } = sky.material.uniforms as Record<'top' | 'bottom', { value: Color }>
  return {
    lights: [
      sun('#c8c4e8', 1.1, [0, 9, 4]),
      // Relleno blanco (0,9 en el original): de frente, dejaba manchas en el busto de cromo.
      sun('#ffffff', 0.55, [-3, 3, 5]),
      // Contraluz del sol: bajo, para que no deje una franja naranja en el suelo.
      sun('#ff9a50', DAVID.synthBacklight, [0, 5, -30]),
      point('#ff5fc8', DAVID.synthPanelLight, 9, [-3.2, 1.6, -9]),
      point('#36c8d8', 6, 7, [1.6, 0.5, -6.2]),
    ],
    update: (p) => {
      const t = ease(p)
      camera.position.set(0, 1.1 + 0.55 * t, 9.3 * t)
      camera.rotation.set(MathUtils.degToRad(-4), 0, 0)
      const i = Math.min(2, Math.floor(p * 3))
      const k = p * 3 - i
      const [from, to] = [SYNTH_STOPS[i], SYNTH_STOPS[i + 1]]
      if (!from || !to) return
      top.value.lerpColors(from[0], to[0], k)
      bottom.value.lerpColors(from[1], to[1], k)
    },
  }
}
