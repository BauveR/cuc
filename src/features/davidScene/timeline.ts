import { DAVID_SCENES, type DavidSceneId } from './david.config'

const TOTAL = DAVID_SCENES.reduce((sum, s) => sum + s.duration, 0)

const clamp01 = (n: number): number => Math.min(1, Math.max(0, n))

/**
 * Progreso global del scroll (0..1) → escena activa y su progreso propio,
 * repartiendo el recorrido según la duración de cada tramo del vídeo.
 */
export const sceneAt = (progress: number): { readonly id: DavidSceneId; readonly local: number } => {
  let start = 0
  const t = clamp01(progress) * TOTAL
  for (const scene of DAVID_SCENES) {
    const end = start + scene.duration
    if (t < end) return { id: scene.id, local: (t - start) / scene.duration }
    start = end
  }
  const last = DAVID_SCENES[DAVID_SCENES.length - 1]
  return { id: last?.id ?? 'synthwave', local: 1 }
}

/** Campo de visión vertical que garantiza `minHFov` de ancho aunque la ventana sea estrecha. */
export const fovFor = (aspect: number, baseVFov: number, minHFov: number): number => {
  const rad = (deg: number) => (deg * Math.PI) / 180
  const needed = (2 * Math.atan(Math.tan(rad(minHFov / 2)) / aspect) * 180) / Math.PI
  return Math.max(baseVFov, needed)
}
