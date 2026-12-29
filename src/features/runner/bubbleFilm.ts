import type { JellyLook } from './jellyShader'

const f = (x: number) => x.toFixed(3)

/**
 * Película de jabón: interferencia de capa fina (dos reflejos, arriba y abajo
 * de la película, se suman o se anulan según el grosor y el ángulo). El grosor
 * fluye con el tiempo y la posición, así que las bandas magenta, verde y oro
 * se mueven por el cuerpo como en una burbuja. Devuelve la reflectancia RGB
 * (0…1) ya saturada.
 */
export const filmGlsl = (look: JellyLook): string => /* glsl */ `
vec3 jFilm(float ndv, vec3 p, float t) {
  float s = t * ${f(look.filmSpeed)};
  float flow = sin(p.y * 9.0 - s * 0.7 + sin(p.x * 5.0 + p.z * 4.0 + s * 0.5) * 1.8);
  float swirl = sin(p.x * 11.0 - p.y * 4.0 + p.z * 6.0 + s * 0.9) * 0.4;
  float h = clamp(0.5 + 0.5 * (flow * 0.6 + swirl), 0.0, 1.0);
  float d = mix(${f(look.filmMin)}, ${f(look.filmMax)}, h);
  float sinT2 = (1.0 - ndv * ndv) / (1.33 * 1.33);
  float opd = 2.0 * 1.33 * d * sqrt(1.0 - sinT2);
  vec3 c = sin(3.14159 * opd / vec3(650.0, 532.0, 450.0));
  c *= c;
  return clamp(mix(vec3(dot(c, vec3(0.3333))), c, 1.7), 0.0, 1.0);
}
`

/**
 * Tras la refracción: la película colorea el reflejo del entorno, con más
 * fuerza hacia los bordes (fresnel), y el brillo del borde toma su color.
 */
export const filmTail = (look: JellyLook): string => /* glsl */ `
  vec3 film = jFilm(ndv, vJW, uTime);
  vec3 envR = vec3(0.8);
  #ifdef ENVMAP_TYPE_PMREM
    envR = textureLod(envMap, envMapRotation * reflect(-V, Nw), 2.0).rgb;
  #endif
  float filmFr = mix(0.35, 1.0, pow(1.0 - ndv, 1.5));
  gl_FragColor.rgb += film * (0.3 + envR) * filmFr * ${f(look.film)};`
