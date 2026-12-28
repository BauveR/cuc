import { Box3, CustomBlending, OneFactor, ZeroFactor, AddEquation, Color, ConeGeometry, DoubleSide, Mesh, ShaderMaterial, Vector3, type Object3D } from 'three'

/** Conos de luz de los flexos: color, opacidad y radio de la base. */
export interface ConeConfig {
  /** Material emisivo de la bombilla y superficie donde cae la luz. */
  readonly bulb: string
  readonly surface: string
  readonly color: string
  readonly opacity: number
  readonly radius: number
}

/**
 * Haz de luz falso pero barato: cono abierto, aditivo y sin escribir
 * profundidad. Más denso junto a la bombilla y en el eje (los bordes, vistos
 * de canto, se desvanecen), como polvo iluminado en el aire.
 */
const coneMaterial = (color: string, opacity: number, height: number) =>
  new ShaderMaterial({
    uniforms: { color: { value: new Color(color) }, opacity: { value: opacity }, height: { value: height } },
    vertexShader: /* glsl */ `
      uniform float height;
      varying float vAlong;
      varying float vFacing;
      void main() {
        vAlong = clamp(-position.y / height, 0.0, 1.0);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vec3 n = normalize(normalMatrix * normal);
        vFacing = abs(dot(n, normalize(-mv.xyz)));
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 color;
      uniform float opacity;
      varying float vAlong;
      varying float vFacing;
      void main() {
        float along = clamp(1.0 - vAlong, 0.0, 1.0);
        float facing = clamp(vFacing, 0.0, 1.0);
        float a = opacity * along * sqrt(along) * facing * sqrt(facing);
        gl_FragColor = vec4(color * a, 0.0);
      }`,
    transparent: true,
    depthWrite: false,
    side: DoubleSide,
    // Suma la luz al color sin tocar el alfa del lienzo (que es transparente
    // sobre el póster): con AdditiveBlending el alfa también se acumulaba.
    blending: CustomBlending,
    blendEquation: AddEquation,
    blendSrc: OneFactor,
    blendDst: OneFactor,
    blendSrcAlpha: ZeroFactor,
    blendDstAlpha: OneFactor,
  })

/**
 * Un cono por cada bombilla del modelo: vértice en la bombilla y base sobre
 * la superficie (mesa) del mismo flexo, apuntando hacia abajo.
 */
export const createLightCones = (model: Object3D, config: ConeConfig): Mesh[] => {
  model.updateWorldMatrix(true, true)
  const cones: Mesh[] = []
  model.traverse((o) => {
    const bulb = o as Mesh
    if (!bulb.isMesh || (bulb.material as { name?: string }).name !== config.bulb) return
    const top = new Box3().setFromObject(bulb).getCenter(new Vector3())
    const desk = bulb.parent?.children.find((c) => ((c as Mesh).material as { name?: string })?.name === config.surface)
    const floor = desk ? new Box3().setFromObject(desk).max.y : top.y - 1
    const height = Math.max(0.2, top.y - floor)
    const geometry = new ConeGeometry(config.radius, height, 32, 1, true).translate(0, -height / 2, 0)
    const cone = new Mesh(geometry, coneMaterial(config.color, config.opacity, height))
    cone.name = 'LightCone'
    cone.position.copy(top)
    cone.renderOrder = 2
    cones.push(cone)
  })
  return cones
}
