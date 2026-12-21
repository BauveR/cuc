import { Plane, Raycaster, Vector2, Vector3, type Camera } from 'three'

const PLANE = new Plane(new Vector3(0, 0, 1), 0)

/**
 * Puntos de pantalla (NDC del lienzo) → plano del personaje (z = 0).
 * Devuelve null si el rayo no lo corta (no pasa con la cámara del config).
 */
export class FloorProjector {
  private readonly caster = new Raycaster()
  private readonly ndc = new Vector2()
  private readonly hit = new Vector3()

  toFloor(camera: Camera, x: number, y: number): Vector3 | null {
    this.ndc.set(x, y)
    this.caster.setFromCamera(this.ndc, camera)
    return this.caster.ray.intersectPlane(PLANE, this.hit)
  }

  /** y del mundo en el plano para una altura de pantalla (o `fallback`). */
  yAt(camera: Camera, ndcY: number, fallback: number): number {
    return this.toFloor(camera, 0, ndcY)?.y ?? fallback
  }
}
