import { HalfFloatType, PerspectiveCamera, Scene, Vector2, WebGLRenderTarget, type Camera, type WebGLRenderer } from 'three'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { applyGrade, GradeShader } from './gradeShader'
import type { Look } from './look.config'

/** Cadena de post-procesado compartida por las dos escenas. */
export interface PostFx {
  readonly render: (scene: Scene, camera: Camera, look: Look) => void
  readonly setSize: (width: number, height: number, dpr: number) => void
  readonly dispose: () => void
}

/**
 * Render HDR (half float, MSAA ×4: el composer no hereda el antialias del
 * lienzo) → bloom → gradación → OutputPass (tone mapping del renderer y sRGB).
 * Las escenas se intercambian cambiando la escena/cámara del RenderPass.
 */
export const createPostFx = (gl: WebGLRenderer): PostFx => {
  const target = new WebGLRenderTarget(1, 1, { type: HalfFloatType, samples: 4 })
  const composer = new EffectComposer(gl, target)
  // Escena y cámara de relleno: se sustituyen por las de la escena activa en cada render.
  const renderPass = new RenderPass(new Scene(), new PerspectiveCamera())
  const bloom = new UnrealBloomPass(new Vector2(1, 1), 1, 0.5, 0.9)
  const grade = new ShaderPass(GradeShader)
  composer.addPass(renderPass)
  composer.addPass(bloom)
  composer.addPass(grade)
  composer.addPass(new OutputPass())

  return {
    render: (scene, camera, look) => {
      renderPass.scene = scene
      renderPass.camera = camera
      bloom.strength = look.bloom.strength
      bloom.radius = look.bloom.radius
      bloom.threshold = look.bloom.threshold
      applyGrade(grade.uniforms as never, look.grade)
      composer.render()
    },
    setSize: (width, height, dpr) => {
      composer.setPixelRatio(dpr)
      composer.setSize(width, height)
    },
    dispose: () => {
      bloom.dispose()
      grade.dispose()
      composer.dispose()
    },
  }
}
