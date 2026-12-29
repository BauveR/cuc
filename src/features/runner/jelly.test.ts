import { describe, expect, it } from 'vitest'
import { BackSide, Bone, BoxGeometry, FrontSide, Mesh, type WebGLProgramParametersWithUniforms } from 'three'
import { createJellyMaterial, createJellyUniforms } from './jellyMaterial'
import { fragmentTail } from './jellyShader'
import { LOOK } from './runner.config'
import { addThickness, boneSegments } from './thickness'

const compile = (side: typeof FrontSide | typeof BackSide, alpha: number) => {
  const uniforms = createJellyUniforms()
  const material = createJellyMaterial(uniforms, side, alpha)
  const shader = {
    uniforms: {},
    vertexShader: 'void main() {\n#include <skinning_vertex>\n}',
    fragmentShader: 'void main() {\n#include <dithering_fragment>\n}',
  } as unknown as WebGLProgramParametersWithUniforms
  material.onBeforeCompile(shader, undefined as never)
  return { material, shader, uniforms }
}

describe('material gominola', () => {
  it('inyecta temblor, refracción teñida y translucidez y comparte los uniforms', () => {
    const { material, shader, uniforms } = compile(FrontSide, 1)
    expect(shader.vertexShader).toContain('attribute float aThick')
    expect(shader.vertexShader).toContain('uWobble')
    expect(shader.fragmentShader).toContain('jSSS(')
    expect(shader.fragmentShader).toContain('refract(-V, Nw')
    expect(shader.fragmentShader).toContain('vec3 jFilm(')
    expect(shader.fragmentShader).toContain('jFilm(ndv, vJW, uTime)')
    expect(shader.uniforms['uTime']).toBe(uniforms.uTime)
    expect(material.transparent).toBe(true)
    expect(material.depthWrite).toBe(true)
  })

  it('la capa interior no escribe profundidad y es más tenue (programa propio)', () => {
    const front = compile(FrontSide, 1)
    const back = compile(BackSide, 0.35)
    expect(back.material.depthWrite).toBe(false)
    expect(back.shader.fragmentShader).toContain('* 0.350 * uFade;')
    expect(back.material.customProgramCacheKey()).not.toBe(front.material.customProgramCacheKey())
  })
})

describe('aspecto propio (otra gominola, otro color)', () => {
  it('otro color = otro programa; el corredor sigue con el suyo', () => {
    const pink = { ...LOOK, color: 0x4a0a2a, shallow: 0xff8cc6, deep: 0xe0127a }
    const uniforms = createJellyUniforms()
    const runner = createJellyMaterial(uniforms, FrontSide, 1)
    const other = createJellyMaterial(uniforms, FrontSide, 1, pink)
    expect(other.customProgramCacheKey()).not.toBe(runner.customProgramCacheKey())
    expect(other.color.getHex()).toBe(pink.color)
    expect(fragmentTail(1, pink)).not.toBe(fragmentTail(1))
  })
})

describe('grosor por vértice', () => {
  const skeleton = () => {
    const root = new Bone()
    root.name = 'root'
    const hips = new Bone()
    const spine = new Bone()
    spine.position.y = 1
    root.add(hips)
    hips.add(spine)
    root.updateMatrixWorld(true)
    return [root, hips, spine]
  }

  it('segmentos hueso→hijo y punta prolongada; ignora root', () => {
    const segs = boneSegments(skeleton())
    expect(segs).toHaveLength(2)
    expect(segs[1]?.[1].y).toBeCloseTo(1.8)
  })

  it('cerca del hueso = fino (0), lejos = grueso (1); solo se calcula una vez', () => {
    const mesh = new Mesh(new BoxGeometry(0.02, 1, 2))
    addThickness(mesh, skeleton())
    const thick = mesh.geometry.getAttribute('aThick')
    const values = Array.from({ length: thick.count }, (_, i) => thick.getX(i))
    expect(Math.min(...values)).toBeGreaterThanOrEqual(0)
    expect(Math.max(...values)).toBe(1)
    addThickness(mesh, [])
    expect(mesh.geometry.getAttribute('aThick')).toBe(thick)
  })
})
