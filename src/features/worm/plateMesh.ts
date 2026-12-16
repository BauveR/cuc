import { BackSide, FrontSide, Group, LatheGeometry, Mesh, MeshPhysicalMaterial, Vector2 } from 'three'
import { WORM } from './worm.config'
import { plateHeight } from './plateSurface'

const { center, radius: R, depth, base, lip } = WORM.plate
/** Grosor del vidrio y muestras del perfil. */
const THICK = 0.012
const STEPS = 28

/** Perfil (r, y) del plato: cara de arriba hacia fuera, labio redondeado y cara de abajo de vuelta. */
const profile = (): Vector2[] => {
  const top = Array.from({ length: STEPS + 1 }, (_, i) => {
    const r = (i / STEPS) * R
    return new Vector2(Math.max(r, 0.001), plateHeight(center[0] + r, center[1]))
  })
  const rim = base + depth
  const lipPts = [new Vector2(R + lip * 0.6, rim + THICK * 0.4), new Vector2(R + lip, rim - THICK * 0.5)]
  const under = top
    .slice()
    .reverse()
    .map((p) => new Vector2(p.x, Math.max(0, p.y - THICK)))
  return [...top, ...lipPts, ...under]
}

const glass = (side: typeof FrontSide | typeof BackSide, opacity: number) =>
  new MeshPhysicalMaterial({
    color: 0xffffff,
    metalness: 0,
    roughness: 0.04,
    clearcoat: 1,
    clearcoatRoughness: 0.03,
    envMapIntensity: 1.4,
    transparent: true,
    opacity,
    depthWrite: false,
    side,
  })

/**
 * Plato de cristal: pared de atrás antes que la lombriz (renderOrder 0) y
 * cara de delante después (3), así se ve dentro del plato y el borde
 * delantero brilla por encima. No proyecta sombra (vidrio): la de la
 * lombriz se ve a través.
 */
export const createPlate = (): { readonly group: Group; readonly dispose: () => void } => {
  const geometry = new LatheGeometry(profile(), 96)
  const back = glass(BackSide, 0.22)
  const front = glass(FrontSide, 0.16)
  const group = new Group()
  group.position.set(center[0], 0, center[1])
  group.add(Object.assign(new Mesh(geometry, back), { renderOrder: 0 }), Object.assign(new Mesh(geometry, front), { renderOrder: 3 }))
  return {
    group,
    dispose: () => {
      geometry.dispose()
      back.dispose()
      front.dispose()
    },
  }
}
