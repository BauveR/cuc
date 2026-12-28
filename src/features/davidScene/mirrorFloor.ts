import { Color, PlaneGeometry } from 'three'
import { Reflector } from 'three/examples/jsm/objects/Reflector.js'

/** Suelo espejo: tamaño, altura, color base y cuánto refleja. */
export interface MirrorConfig {
  /** Centro [x, z] y medidas [ancho, fondo] del plano (las del suelo del GLB). */
  readonly center: readonly [number, number]
  readonly size: readonly [number, number]
  readonly y: number
  /** Color propio del suelo (sRGB); el reflejo se suma encima. */
  readonly color: string
  /** 0..1: cuánto del reflejo se ve. */
  readonly strength: number
  /** Desenfoque del reflejo (en UV del lienzo): suelo pulido, no espejo perfecto. */
  readonly blur: number
  /** Resolución del render reflejado (cuadrado). */
  readonly resolution: number
}

/**
 * Reflector con su propio shader: color del suelo + reflejo desenfocado
 * (9 muestras) y atenuado. Mismos uniforms que Reflector.ReflectorShader
 * (color, tDiffuse, textureMatrix) más strength y blur.
 */
const MirrorShader = {
  name: 'DavidMirror',
  uniforms: {
    color: { value: null },
    tDiffuse: { value: null },
    textureMatrix: { value: null },
    strength: { value: 0.5 },
    blur: { value: 0.002 },
  },
  vertexShader: /* glsl */ `
    uniform mat4 textureMatrix;
    varying vec4 vUv;
    void main() {
      vUv = textureMatrix * vec4(position, 1.0);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }`,
  fragmentShader: /* glsl */ `
    uniform vec3 color;
    uniform sampler2D tDiffuse;
    uniform float strength, blur;
    varying vec4 vUv;
    void main() {
      vec2 uv = vUv.xy / vUv.w;
      vec3 r = vec3(0.0);
      for (int x = -1; x <= 1; x++)
        for (int y = -1; y <= 1; y++)
          r += texture2D(tDiffuse, uv + vec2(float(x), float(y)) * blur).rgb;
      gl_FragColor = vec4(color + r / 9.0 * strength, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
}

/** Crea el plano espejo (horizontal, mirando arriba) listo para añadir a la escena. */
export const createMirrorFloor = (config: MirrorConfig): Reflector => {
  const mirror = new Reflector(new PlaneGeometry(config.size[0], config.size[1]), {
    color: new Color(config.color),
    textureWidth: config.resolution,
    textureHeight: config.resolution,
    clipBias: 0.003,
    multisample: 0,
    shader: MirrorShader,
  })
  const uniforms = (mirror.material as unknown as { uniforms: typeof MirrorShader.uniforms }).uniforms
  uniforms.strength.value = config.strength
  uniforms.blur.value = config.blur
  mirror.name = 'MirrorFloor'
  mirror.rotation.x = -Math.PI / 2
  mirror.position.set(config.center[0], config.y, config.center[1])
  return mirror
}
