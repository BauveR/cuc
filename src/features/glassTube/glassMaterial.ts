import { Color, ShaderMaterial, type Side } from 'three'

/*
 * Cristal legible sobre papel claro. Con transparencia normal los reflejos se
 * pierden; aquí el borde se opaca y aclara (Fresnel) y una franja vertical en
 * espacio de vista hace de reflejo de ventana, como en un tubo de vidrio real.
 */
const vertexShader = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vView = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`

const fragmentShader = /* glsl */ `
  uniform vec3 uTint;
  uniform vec3 uNeon;
  uniform float uInner;
  uniform float uBase;
  uniform float uEdge;
  uniform float uStreak;
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    vec3 n = normalize(vNormal);
    if (!gl_FrontFacing) n = -n;
    float fresnel = pow(1.0 - clamp(abs(dot(n, normalize(vView))), 0.0, 1.0), 2.5);
    float streak = smoothstep(0.35, 0.5, n.x) * (1.0 - smoothstep(0.5, 0.68, n.x)) * smoothstep(0.0, 0.4, n.z);
    float lit = (1.0 - fresnel) * uInner; // el neón ilumina el cristal desde dentro
    vec3 color = mix(mix(uTint, uNeon, lit), vec3(1.0), fresnel * 0.45 + streak * uStreak);
    float alpha = clamp(uBase + lit * 0.15 + fresnel * uEdge + streak * uStreak * 0.8, 0.0, 1.0);
    gl_FragColor = vec4(color, alpha);
  }
`

export interface GlassOptions {
  readonly tint: string
  /** Opacidad del centro del tubo (casi transparente). */
  readonly base: number
  /** Opacidad extra en los bordes. */
  readonly edge: number
  /** Intensidad de la franja de brillo (0 = sin ella). */
  readonly streak: number
  /** Color y fuerza de la luz del neón sobre el cristal (0 = sin teñir). */
  readonly neon: string
  readonly inner: number
  readonly side: Side
}

export const createGlassMaterial = ({ tint, base, edge, streak, neon, inner, side }: GlassOptions): ShaderMaterial =>
  new ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms: {
      uTint: { value: new Color(tint) },
      uBase: { value: base },
      uEdge: { value: edge },
      uStreak: { value: streak },
      uNeon: { value: new Color(neon) },
      uInner: { value: inner },
    },
    side,
    transparent: true,
    depthWrite: false,
  })
