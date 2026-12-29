import { Box3, Group, Vector3, type Mesh, type Object3D } from 'three'

/** Centro vertical del modelo en reposo (cajas de las geometrías: sin recorrer vértices con huesos). */
const centerY = (model: Object3D): number => {
  const box = new Box3()
  model.updateMatrixWorld(true)
  model.traverse((o) => {
    const geometry = (o as Mesh).geometry
    if (!geometry) return
    if (!geometry.boundingBox) geometry.computeBoundingBox()
    if (geometry.boundingBox) box.union(geometry.boundingBox.clone().applyMatrix4(o.matrixWorld))
  })
  return box.isEmpty() ? 0 : box.getCenter(new Vector3()).y
}

/**
 * Cuerpo del personaje en la escena: holder (posición, giro, escala) → jelly
 * (deformación y pivote) → modelo. De pie pivota en los pies; flotando, en el
 * centro del cuerpo (gira sobre sí mismo sin desplazarse).
 */
export class RunnerBody {
  readonly holder = new Group()
  private readonly jelly = new Group()
  /** Altura del centro del cuerpo (a tamaño 1). */
  readonly center: number

  constructor(model: Object3D) {
    this.center = centerY(model)
    this.jelly.add(model)
    this.holder.add(this.jelly)
    this.holder.rotation.order = 'ZXY' // gira sobre su eje y después se inclina
  }

  /** De pie: pies en (x, y), girado `rotY`, aplastado/estirado e inclinado. */
  stand(x: number, y: number, rotY: number, scaleY: number, scaleXZ: number, lean: number): void {
    this.holder.position.set(x, y, 0)
    this.holder.rotation.set(0, rotY, 0)
    this.jelly.position.y = 0
    this.jelly.scale.set(scaleXZ, scaleY, scaleXZ)
    this.jelly.rotation.set(lean, 0, 0)
  }

  /** Flotando: pies en (x, y) si estuviera derecho; gira alrededor del centro. */
  float(x: number, y: number, rotX: number, rotY: number, rotZ: number): void {
    const size = this.holder.scale.y
    this.holder.position.set(x, y + this.center * size, 0)
    this.holder.rotation.set(rotX, rotY, rotZ)
    this.jelly.position.y = -this.center
    this.jelly.scale.setScalar(1)
    this.jelly.rotation.set(0, 0, 0)
  }
}
