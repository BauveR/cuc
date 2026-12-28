import { useEffect, useRef, type RefObject } from 'react'
import { useThree } from '@react-three/fiber'
import { createPostFx, type PostFx } from './postFx'

/**
 * Cadena de post-procesado (bloom + gradación) si `enabled`; si no, null y
 * se dibuja directo (GPU modestas). Sigue el tamaño y el DPR del lienzo,
 * también cuando AdaptiveQuality lo baja.
 */
export const usePostFx = (enabled: boolean): RefObject<PostFx | null> => {
  const { gl, size, viewport, invalidate } = useThree()
  const fx = useRef<PostFx | null>(null)

  useEffect(() => {
    if (!enabled) return
    const created = createPostFx(gl)
    fx.current = created
    invalidate()
    return () => {
      fx.current = null
      created.dispose()
    }
  }, [enabled, gl, invalidate])

  useEffect(() => {
    fx.current?.setSize(size.width, size.height, viewport.dpr)
    invalidate()
  }, [enabled, size, viewport.dpr, invalidate])

  return fx
}
