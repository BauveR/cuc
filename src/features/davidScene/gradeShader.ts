import { Vector3 } from 'three'
import type { Grade } from './look.config'

/**
 * Corrección de color en espacio lineal (antes de OutputPass, que pasa a sRGB):
 * exposición → lift/gain → saturación → contraste (en log, alrededor del gris
 * medio 0,18) → viñeta. Sin texturas ni bucles: barato incluso en móvil.
 */
export const GradeShader = {
  name: 'DavidGrade',
  uniforms: {
    tDiffuse: { value: null },
    exposure: { value: 1 },
    contrast: { value: 1 },
    saturation: { value: 1 },
    lift: { value: new Vector3() },
    gain: { value: new Vector3(1, 1, 1) },
    vignette: { value: 0 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }`,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float exposure, contrast, saturation, vignette;
    uniform vec3 lift, gain;
    varying vec2 vUv;
    void main() {
      vec4 texel = texture2D(tDiffuse, vUv);
      vec3 c = texel.rgb * exposure;
      c = c * gain + lift * (1.0 - clamp(c, 0.0, 1.0));
      float luma = dot(c, vec3(0.2126, 0.7152, 0.0722));
      c = max(mix(vec3(luma), c, saturation), 0.0);
      c = 0.18 * pow(c / 0.18 + 1e-5, vec3(contrast));
      vec2 d = vUv - 0.5;
      c *= 1.0 - vignette * smoothstep(0.2, 0.85, dot(d, d) * 2.0);
      gl_FragColor = vec4(c, texel.a);
    }`,
}

type Uniforms = { [K in keyof typeof GradeShader.uniforms]: { value: unknown } }

/** Copia una gradación a los uniforms del pase. */
export const applyGrade = (uniforms: Uniforms, grade: Grade): void => {
  uniforms.exposure.value = grade.exposure
  uniforms.contrast.value = grade.contrast
  uniforms.saturation.value = grade.saturation
  ;(uniforms.lift.value as Vector3).set(...grade.lift)
  ;(uniforms.gain.value as Vector3).set(...grade.gain)
  uniforms.vignette.value = grade.vignette
}
