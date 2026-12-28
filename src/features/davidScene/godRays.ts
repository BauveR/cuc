import { Vector2, Vector3, type Camera } from 'three'

/** Rayos de sol en pantalla: de dónde salen y cómo se alargan. */
export interface GodRaysConfig {
  /** Centro del sol en el mundo. */
  readonly source: readonly [number, number, number]
  readonly strength: number
  /** Por muestra (0..1): cuánto se apaga el rayo al alejarse del sol. */
  readonly decay: number
  /** Longitud del rayo (fracción de la distancia al sol). */
  readonly density: number
  /** Luminancia mínima que emite rayos. */
  readonly threshold: number
  /** Solo emite lo que está a menos de este radio del sol (UV): los neones no. */
  readonly radius: number
}

/**
 * Luz volumétrica en pantalla (dispersión radial): cada píxel acumula la luz
 * brillante que hay entre él y el sol. Lo que tapa el sol (palmeras,
 * paneles) corta los rayos. 40 muestras con jitter, un pase a pantalla completa.
 */
export const GodRaysShader = {
  name: 'DavidGodRays',
  uniforms: {
    tDiffuse: { value: null },
    sun: { value: new Vector2(0.5, 0.5) },
    strength: { value: 0 },
    decay: { value: 0.96 },
    density: { value: 0.8 },
    threshold: { value: 0.9 },
    radius: { value: 0.3 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }`,
  fragmentShader: /* glsl */ `
    #define SAMPLES 40
    uniform sampler2D tDiffuse;
    uniform vec2 sun;
    uniform float strength, decay, density, threshold, radius;
    varying vec2 vUv;
    void main() {
      vec4 base = texture2D(tDiffuse, vUv);
      vec2 step = (vUv - sun) * density / float(SAMPLES);
      // Desplazamiento aleatorio por píxel: sin él, las 40 muestras dibujan
      // copias escalonadas del sol (un «sol doble») en vez de un haz continuo.
      float jitter = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
      vec2 uv = vUv - step * jitter;
      float weight = 1.0;
      vec3 rays = vec3(0.0);
      for (int i = 0; i < SAMPLES; i++) {
        uv -= step;
        vec3 s = max(texture2D(tDiffuse, uv).rgb - threshold, 0.0);
        rays += s * weight * smoothstep(radius, 0.0, distance(uv, sun));
        weight *= decay;
      }
      gl_FragColor = vec4(base.rgb + rays * strength / float(SAMPLES), base.a);
    }`,
}

const projected = new Vector3()

/**
 * Posición del sol en UV de pantalla y factor de visibilidad: 0 si está
 * detrás de la cámara, y se apaga suave al salir del encuadre.
 */
export const sunOnScreen = (source: GodRaysConfig['source'], camera: Camera, out: Vector2): number => {
  projected.set(...source).project(camera)
  out.set(projected.x * 0.5 + 0.5, projected.y * 0.5 + 0.5)
  if (projected.z > 1) return 0
  const outside = Math.max(Math.abs(projected.x), Math.abs(projected.y)) - 1
  return Math.min(1, Math.max(0, 1 - outside / 0.4))
}
