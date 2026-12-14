import { Color } from 'three'
import { LOOK } from './runner.config'

/**
 * GLSL de la gominola, inyectado en MeshPhysicalMaterial (onBeforeCompile).
 * Variante "lisa" del prototipo: sin cristales de azúcar ni destellos (su
 * aporte era 0), así cada píxel se ahorra un Voronoi de 27 celdas.
 */
export const GLSL_COMMON = /* glsl */ `
varying vec3 vJPos; varying vec3 vJN; varying vec3 vJW; varying vec3 vJWN; varying float vThick;
uniform float uTime;
uniform vec3 uLP[2]; uniform vec3 uLC[2]; uniform vec3 uSunDir; uniform vec3 uSunCol;
vec3 jHash3(vec3 p) {
  p = vec3(dot(p, vec3(127.1, 311.7, 74.7)), dot(p, vec3(269.5, 183.3, 246.1)), dot(p, vec3(113.5, 271.9, 124.6)));
  return fract(sin(p) * 43758.5453);
}
// Celdas de Voronoi: cada celda = una burbuja
float jWorley(vec3 x, out vec3 id) {
  vec3 i = floor(x), f = fract(x); float d = 8.0; id = i;
  for (int z = -1; z <= 1; z++) for (int y = -1; y <= 1; y++) for (int k = -1; k <= 1; k++) {
    vec3 g = vec3(float(k), float(y), float(z));
    vec3 r = g + jHash3(i + g) - f;
    float dd = dot(r, r);
    if (dd < d) { d = dd; id = i + g; }
  }
  return sqrt(d);
}
// Translucidez (aproximación GDC 2011): luz que entra por detrás y sale por delante
vec3 jSSS(vec3 L, vec3 N, vec3 V, vec3 col, float thin) {
  vec3 H = normalize(L + N * 0.45);
  float back = pow(clamp(dot(V, -H), 0.0, 1.0), 3.0);
  float wrap = clamp((dot(N, L) + 0.6) / 1.6, 0.0, 1.0) * 0.25;
  return col * (back * 1.5 + wrap) * thin;
}
`

export const VERTEX_HEAD = 'attribute float aThick;\nuniform float uWobble;\n'

/** Temblor de gelatina (igual en el pre-paso de profundidad: misma silueta). */
const WOBBLE = /* glsl */ `#include <skinning_vertex>
  float jw = sin(uTime * 22.0 + transformed.y * 28.0) * 0.6
           + sin(uTime * 31.0 + transformed.x * 35.0 + transformed.z * 20.0) * 0.4;
  transformed += normalize(objectNormal) * jw * uWobble;`

export const DEPTH_VERTEX_HEAD = 'uniform float uTime;\nuniform float uWobble;\n'
export const DEPTH_SKINNING = WOBBLE

/** Tras el skinning: temblor de gelatina + datos para la translucidez. */
export const VERTEX_SKINNING = /* glsl */ `${WOBBLE}
  vJPos = position; vJN = normal; vThick = aThick;
  vJW  = (modelMatrix * vec4(transformed, 1.0)).xyz;
  vJWN = normalize(mat3(modelMatrix) * objectNormal);`

const f = (x: number) => x.toFixed(3)
const inside = new Color(LOOK.inside)

/** Final del fragment: translucidez, burbujas y opacidad por grosor/borde. */
export const fragmentTail = (alphaMul: number): string => /* glsl */ `#include <dithering_fragment>
  vec3 V = normalize(cameraPosition - vJW);
  vec3 Nw = normalize(vJWN) * (gl_FrontFacing ? 1.0 : -1.0);
  float thin = 1.0 - vThick;

  vec3 sss = vec3(0.0);
  for (int i = 0; i < 2; i++) {
    vec3 Lv = uLP[i] - vJW;
    float att = 1.0 / (1.0 + dot(Lv, Lv) * 0.35);
    sss += jSSS(normalize(Lv), Nw, V, uLC[i] * att, thin);
  }
  sss += jSSS(uSunDir, Nw, V, uSunCol, thin);
  sss = (sss + 0.08 * thin) * vec3(${f(inside.r)}, ${f(inside.g)}, ${f(inside.b)}) * ${f(LOOK.sss)};
  gl_FragColor.rgb += sss;

  float bub = 0.0;
  for (int b = 0; b < 3; b++) {
    float depth = 0.012 + float(b) * 0.018;
    vec3 bId; float bd = jWorley((vJPos - normalize(vJN) * depth) * (55.0 + float(b) * 22.0), bId);
    float has = step(1.0 - ${f(LOOK.bubbles)} * 0.25, jHash3(bId + 7.0).y);
    float r = 0.12 + jHash3(bId).z * 0.1;
    bub += has * (smoothstep(r, r * 0.75, bd) - smoothstep(r * 0.7, r * 0.3, bd) * 0.8) * (1.0 - float(b) * 0.25);
  }
  gl_FragColor.rgb += bub * 0.35;

  float jfr = pow(1.0 - abs(dot(Nw, V)), ${f(LOOK.rim)});
  float ja = mix(mix(${f(LOOK.center)}, ${f(LOOK.thickAlpha)}, vThick), ${f(LOOK.edge)}, jfr);
  float lum = max(max(gl_FragColor.r, gl_FragColor.g), gl_FragColor.b);
  ja = max(ja, smoothstep(0.9, 1.2, lum) * ${f(LOOK.glow)});
  ja = max(ja, min(1.0, length(sss) * 0.5 + bub * 0.4));
  gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(1.0), jfr * 0.15);
  gl_FragColor.a = clamp(ja, 0.0, 1.0) * ${f(alphaMul)};`
