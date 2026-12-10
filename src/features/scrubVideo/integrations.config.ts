import type { VideoRendition } from '@/features/heroVideo/video.config'

const MB = 1024 * 1024

const rendition = (name: string, width: number, height: number, maxMb: number): VideoRendition => ({
  src: `/video/integrations-${name}.mp4`,
  poster: { avif: `/video/integrations-${name}.avif`, webp: `/video/integrations-${name}.webp` },
  width,
  height,
  maxBytes: maxMb * MB,
})

/**
 * Vídeo de Integraciones (4,78 s), a pantalla completa y avanzando con el scroll.
 * Generado con scripts/encode-integrations-video.sh desde media-src/integraciones-v3.m4v.
 * H.264 30 fps (143 fotogramas en ~4,5 pantallas: uno cada ~31 px), todos
 * los fotogramas clave: seek inmediato en cualquier punto.
 */
export const INTEGRATIONS_VIDEO = {
  landscapeHd: rendition('landscape-hd', 1920, 1080, 5.5),
  landscape: rendition('landscape', 1280, 720, 3),
  portrait: rendition('portrait', 606, 1080, 2),
  /** Pantalla completa: vertical cuando la ventana es más alta que ancha. */
  portraitQuery: '(orientation: portrait)',
  /** Igual que en el hero: 1280 px se vería estirado en pantallas grandes/Retina. */
  hdQuery: '(min-width: 1280px), (min-width: 1024px) and (min-resolution: 2dppx)',
} as const
