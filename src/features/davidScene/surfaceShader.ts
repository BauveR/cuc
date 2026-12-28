/**
 * GLSL de las superficies procedurales. El GLB no trae UVs: el ruido se evalúa
 * en 3D sobre la posición de mundo (textura sólida, sin costuras ni proyección).
 * Cada tipo devuelve altura (relieve), variación de rugosidad y tinte.
 */
export const SURFACE_KINDS = { grain: 1, marble: 2, brushed: 3, satin: 4 } as const
export type SurfaceKind = keyof typeof SURFACE_KINDS

/** Frecuencia más alta de cada tipo: con ella se apaga el relieve a lo lejos (sin parpadeo). */
const HIGH_FREQ: Record<SurfaceKind, number> = { grain: 9, marble: 3, brushed: 40, satin: 2 }

const noise = /* glsl */ `
float sHash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float sNoise(vec3 x) {
  vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(sHash(i), sHash(i + vec3(1, 0, 0)), f.x), mix(sHash(i + vec3(0, 1, 0)), sHash(i + vec3(1, 1, 0)), f.x), f.y),
             mix(mix(sHash(i + vec3(0, 0, 1)), sHash(i + vec3(1, 0, 1)), f.x), mix(sHash(i + vec3(0, 1, 1)), sHash(i + vec3(1, 1, 1)), f.x), f.y), f.z);
}
float sFbm(vec3 p) { float a = 0.5, s = 0.0; for (int k = 0; k < 4; k++) { s += a * sNoise(p); p = p * 2.03 + 17.1; a *= 0.5; } return s / 0.9375; }
`

const surface = /* glsl */ `
void surface(vec3 w, out float h, out float r, out vec3 tint) {
  vec3 p = w * uSurfScale;
#if SURF_KIND == 1
  float g = sNoise(p * 9.0);
  float ripple = sin(dot(p.xz, vec2(0.8, 0.6)) * 3.0 + sFbm(p * 0.4) * 5.0) * 0.5 + 0.5;
  h = g * 0.6 + ripple * 0.4; r = g - 0.5;
  tint = vec3(1.0 + uSurfTint * (ripple - 0.5 + (g - 0.5) * 0.6));
#elif SURF_KIND == 2
  float f = sFbm(p);
  float v1 = pow(1.0 - abs(sin((p.x + p.y * 0.6 + p.z * 0.3) * 2.0 + f * 6.0)), 40.0);
  float v2 = pow(1.0 - abs(sin((p.z - p.y * 0.4) * 5.0 + sFbm(p * 2.3) * 5.0)), 60.0);
  float vein = v1 * 0.55 + v2 * 0.3;
  h = f * 0.5 - vein * 0.5; r = f - 0.5 + vein * 0.4;
  tint = mix(vec3(1.0 + uSurfTint * (f - 0.5)), uSurfVein, vein);
#elif SURF_KIND == 3
  float s = sNoise(vec3(p.x * 0.2, p.y * 40.0, p.z * 40.0)) * 0.7 + sNoise(p * 3.0) * 0.3;
  h = s; r = s - 0.5; tint = vec3(1.0 + uSurfTint * (s - 0.5));
#else
  float n = sFbm(p * 2.0);
  h = n; r = n - 0.5; tint = vec3(1.0 + uSurfTint * (n - 0.5));
#endif
  h *= uSurfBump * (1.0 - smoothstep(0.35, 1.0, length(fwidth(p * SURF_HF))));
}
`

/** Relieve por derivadas de pantalla (Mikkelsen): no necesita tangentes ni UVs. */
const bump = /* glsl */ `
{
  vec3 dpdx = dFdx(-vViewPosition), dpdy = dFdy(-vViewPosition);
  vec3 r1 = cross(dpdy, normal), r2 = cross(normal, dpdx);
  float det = dot(dpdx, r1);
  vec3 grad = sign(det) * (dFdx(sH) * r1 + dFdy(sH) * r2);
  normal = normalize(abs(det) * normal - grad);
}
`

export interface ShaderSource {
  vertexShader: string
  fragmentShader: string
}

const inject = (src: string, anchor: string, code: string): string => {
  if (!src.includes(anchor)) throw new Error(`surface: falta ${anchor}`)
  return src.replace(anchor, `${anchor}\n${code}`)
}

/** Añade la superficie `kind` a un shader estándar de three (MeshStandard/Physical). */
export const injectSurface = (shader: ShaderSource, kind: SurfaceKind): void => {
  const head = `#define SURF_KIND ${SURFACE_KINDS[kind]}\n#define SURF_HF ${HIGH_FREQ[kind].toFixed(1)}\nvarying vec3 vSurfPos;`
  shader.vertexShader = inject(shader.vertexShader, '#include <common>', 'varying vec3 vSurfPos;')
  shader.vertexShader = inject(
    shader.vertexShader,
    '#include <project_vertex>',
    'vSurfPos = (modelMatrix * vec4(transformed, 1.0)).xyz;',
  )
  let frag = inject(
    shader.fragmentShader,
    '#include <common>',
    `${head}\nuniform float uSurfScale, uSurfBump, uSurfRough, uSurfTint;\nuniform vec3 uSurfVein;\n${noise}${surface}`,
  )
  frag = inject(frag, '#include <clipping_planes_fragment>', 'float sH, sR; vec3 sTint; surface(vSurfPos, sH, sR, sTint);')
  frag = inject(frag, '#include <color_fragment>', 'diffuseColor.rgb *= sTint;')
  frag = inject(frag, '#include <roughnessmap_fragment>', 'roughnessFactor = clamp(roughnessFactor + uSurfRough * sR, 0.04, 1.0);')
  shader.fragmentShader = inject(frag, '#include <normal_fragment_maps>', bump)
}
