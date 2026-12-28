import { describe, expect, it } from 'vitest'
import { MeshBasicMaterial, MeshStandardMaterial, ShaderLib } from 'three'
import { SURFACE_KINDS, injectSurface, type SurfaceKind } from './surfaceShader'
import { applySurface } from './surfaces'
import type { Surface } from './surfaces.config'

const marble: Surface = { kind: 'marble', scale: 1, bump: 0, rough: 0, tint: 0 }
const grain: Surface = { kind: 'grain', scale: 1, bump: 0, rough: 0, tint: 0 }

const standard = () => ({ vertexShader: ShaderLib.physical.vertexShader, fragmentShader: ShaderLib.physical.fragmentShader })

describe('superficies procedurales', () => {
  it.each(Object.keys(SURFACE_KINDS) as SurfaceKind[])('%s encuentra todos sus anclajes en el shader estándar', (kind) => {
    const shader = standard()
    injectSurface(shader, kind)
    expect(shader.vertexShader).toContain('vSurfPos = (modelMatrix')
    expect(shader.fragmentShader).toContain(`#define SURF_KIND ${SURFACE_KINDS[kind]}`)
    expect(shader.fragmentShader).toContain('diffuseColor.rgb *= sTint')
    expect(shader.fragmentShader).toContain('roughnessFactor + uSurfRough')
  })

  it('parchea una vez y separa el programa por tipo', () => {
    const mat = new MeshStandardMaterial()
    applySurface(mat, marble)
    const first = mat.onBeforeCompile
    applySurface(mat, grain)
    expect(mat.onBeforeCompile).toBe(first)
    expect(mat.customProgramCacheKey()).toContain('marble')
  })

  it('no toca materiales sin luz', () => {
    const mat = new MeshBasicMaterial()
    applySurface(mat, grain)
    expect(mat.userData['davidSurface']).toBeUndefined()
  })
})
