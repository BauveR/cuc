import { Mesh, PlaneGeometry, ShadowMaterial } from 'three'

const OPACITY = 0.1

/** Suelo invisible que solo recibe la sombra del personaje (se funde con él). */
export class GroundShadow extends Mesh<PlaneGeometry, ShadowMaterial> {
  constructor() {
    super(new PlaneGeometry(40, 40), new ShadowMaterial({ opacity: OPACITY }))
    this.rotation.x = -Math.PI / 2
    this.receiveShadow = true
  }

  fade(amount: number): void {
    this.material.opacity = OPACITY * amount
  }

  release(): void {
    this.geometry.dispose()
    this.material.dispose()
  }
}
