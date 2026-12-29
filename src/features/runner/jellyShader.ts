import { Color } from 'three'
import { filmTail } from './bubbleFilm'
import { LOOK } from './runner.config'

/** Aspecto de una gominola (el corredor usa LOOK; otra figura puede pasar el suyo). */
export type JellyLook = { readonly [K in keyof typeof LOOK]: number }

/**
 * GLSL de la gominola, inyectado en MeshPhysicalMaterial (onBeforeCompile).
 * Gelatina de cristal: el lienzo va sobre el DOM (no puede refractar la
 * página), así que refracta el entorno (RoomEnvironment) y lo tiñe por
 * absorción según el grosor; barniz y fresnel ponen los reflejos.
 */
export const GLSL_COMMON = /* glsl */ `
varying vec3 vJW; varying vec3 vJWN; varying float vThick;
uniform float uTime; uniform float uFade;
uniform vec3 uLP[2]; uniform vec3 uLC[2]; uniform vec3 uSunDir; uniform vec3 uSunCol;
// Translucidez (aproximación GDC 2011): luz que entra por detrás y sale por delante
vec3 jSSS(vec3 L, vec3 N, vec3 V, vec3 col, float thin) {
  vec3 H = normalize(L + N * 0.45);
  float back = pow(clamp(dot(V, -H), 0.0, 1.0), 3.0);
  float wrap = clamp((dot(N, L) + 0.6) / 1.6, 0.0, 1.0) * 0.25;
  return col * (back * 1.5 + wrap) * thin;
}
`

export const VERTEX_HEAD = 'attribute float aThick;\nuniform float uWobble;\n'

/** Tras el skinning: temblor de gelatina + datos para la translucidez. */
export const VERTEX_SKINNING = /* glsl */ `#include <skinning_vertex>
  vThick = aThick;
  float jw = sin(uTime * 22.0 + transformed.y * 28.0) * 0.6
           + sin(uTime * 31.0 + transformed.x * 35.0 + transformed.z * 20.0) * 0.4;
  transformed += normalize(objectNormal) * jw * uWobble;
  vJW  = (modelMatrix * vec4(transformed, 1.0)).xyz;
  vJWN = normalize(mat3(modelMatrix) * objectNormal);`

const f = (x: number) => x.toFixed(3)
const vec = (hex: number) => {
  const c = new Color(hex)
  return `vec3(${f(c.r)}, ${f(c.g)}, ${f(c.b)})`
}

/** Final del fragment: refracción teñida, translucidez y opacidad por grosor/borde. */
export const fragmentTail = (alphaMul: number, look: JellyLook = LOOK): string => /* glsl */ `#include <dithering_fragment>
  vec3 V = normalize(cameraPosition - vJW);
  vec3 Nw = normalize(vJWN) * (gl_FrontFacing ? 1.0 : -1.0);
  float ndv = clamp(dot(Nw, V), 0.0, 1.0);
  float thin = 1.0 - vThick;

  // Absorción (Beer-Lambert): más recorrido dentro = más azul y más oscuro.
  float path = mix(0.3, 0.75, vThick) * mix(1.0, 0.6, pow(1.0 - ndv, 2.0));
  vec3 tint = mix(${vec(look.shallow)}, ${vec(look.deep)}, smoothstep(0.05, 1.4, path));
  tint *= mix(1.1, 0.75, path);

  // Lo que se ve a través: el entorno refractado (dos muestras = bandas de cristal).
  vec3 seen = vec3(0.35);
  #ifdef ENVMAP_TYPE_PMREM
    vec3 r1 = refract(-V, Nw, ${f(1 / look.ior)});
    vec3 r2 = refract(-V, Nw, ${f(1 / (look.ior * look.ior))});
    seen = textureLod(envMap, envMapRotation * r1, 1.5).rgb * 0.6
         + textureLod(envMap, envMapRotation * r2, 3.0).rgb * 0.4;
  #endif
  gl_FragColor.rgb += seen * tint * ${f(look.refraction)};
${filmTail(look)}

  vec3 sss = vec3(0.0);
  for (int i = 0; i < 2; i++) {
    vec3 Lv = uLP[i] - vJW;
    float att = 1.0 / (1.0 + dot(Lv, Lv) * 0.35);
    sss += jSSS(normalize(Lv), Nw, V, uLC[i] * att, thin);
  }
  sss += jSSS(uSunDir, Nw, V, uSunCol, thin);
  sss = (sss + 0.06 * thin) * ${vec(look.shallow)} * ${f(look.sss)};
  gl_FragColor.rgb += sss;

  float jfr = pow(1.0 - ndv, ${f(look.rim)});
  float ja = mix(mix(${f(look.center)}, ${f(look.thickAlpha)}, vThick), ${f(look.edge)}, jfr);
  float lum = max(max(gl_FragColor.r, gl_FragColor.g), gl_FragColor.b);
  ja = max(ja, smoothstep(0.85, 1.2, lum) * ${f(look.glow)});
  gl_FragColor.rgb = mix(gl_FragColor.rgb, mix(vec3(1.0), film, 0.6), jfr * 0.25);
  gl_FragColor.a = clamp(ja, 0.0, 1.0) * ${f(alphaMul)} * uFade;`
