import { BackSide, Color, Mesh, ShaderMaterial, SphereGeometry, type IUniform } from 'three'

/** Esfera unidad que siempre se dibuja al fondo (xyww), con el color en el fragment. */
const vertexShader = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = position;
    vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0);
    gl_Position = p.xyww;
  }`

/** Oficina: degradado horizontal cian → rosa, con banda clara cerca del horizonte. */
const officeFragment = /* glsl */ `
  varying vec3 vDir;
  uniform vec3 high[5];
  uniform vec3 low[4];
  void main() {
    vec3 d = normalize(vDir);
    float x = clamp((d.x + 0.68) / 1.36, 0.0, 1.0);
    vec3 a = mix(high[0], high[1], clamp(x / 0.30, 0.0, 1.0));
    a = mix(a, high[2], clamp((x - 0.30) / 0.20, 0.0, 1.0));
    a = mix(a, high[3], clamp((x - 0.50) / 0.22, 0.0, 1.0));
    a = mix(a, high[4], clamp((x - 0.72) / 0.28, 0.0, 1.0));
    vec3 b = mix(low[0], low[1], clamp(x / 0.35, 0.0, 1.0));
    b = mix(b, low[2], clamp((x - 0.35) / 0.25, 0.0, 1.0));
    b = mix(b, low[3], clamp((x - 0.60) / 0.40, 0.0, 1.0));
    gl_FragColor = vec4(mix(b, a, clamp(d.y / 0.36, 0.0, 1.0)), 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`

/** Synthwave: degradado vertical de dos colores (animables). */
const synthFragment = /* glsl */ `
  varying vec3 vDir;
  uniform vec3 top;
  uniform vec3 bottom;
  void main() {
    vec3 d = normalize(vDir);
    gl_FragColor = vec4(mix(bottom, top, clamp(d.y / 0.30, 0.0, 1.0)), 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`

const colors = (hex: readonly string[]): Color[] => hex.map((h) => new Color(h))

const createSky = (fragmentShader: string, uniforms: Record<string, IUniform>): Mesh<SphereGeometry, ShaderMaterial> => {
  const material = new ShaderMaterial({ vertexShader, fragmentShader, uniforms, side: BackSide, depthWrite: false })
  const sky = new Mesh(new SphereGeometry(1, 48, 24), material)
  sky.name = 'Sky'
  sky.frustumCulled = false
  sky.renderOrder = -1
  return sky
}

export const createOfficeSky = () =>
  createSky(officeFragment, {
    high: { value: colors(['#0aa3bd', '#3f7ba3', '#6d6c9f', '#b566a0', '#e589b6']) },
    low: { value: colors(['#7fc9d2', '#a9c3cf', '#d9c3d2', '#f6d3da']) },
  })

export const createSynthSky = () =>
  createSky(synthFragment, { top: { value: new Color('#a26a42') }, bottom: { value: new Color('#9c4a34') } })
