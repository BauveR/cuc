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
 * Vídeo de Integraciones (2,27 s), a pantalla completa y avanzando con el scroll.
 * Generado con scripts/encode-integrations-video.sh desde media-src/integraciones-v2.mov.
 * H.264 60 fps (fluido en ~3,5 pantallas de scroll), todos los fotogramas
 * clave: seek inmediato en cualquier punto.
 */
export const INTEGRATIONS_VIDEO = {
  landscapeHd: rendition('landscape-hd', 1920, 1080, 4),
  landscape: rendition('landscape', 1280, 720, 2.5),
  portrait: rendition('portrait', 606, 1080, 1.5),
  /** Pantalla completa: vertical cuando la ventana es más alta que ancha. */
  portraitQuery: '(orientation: portrait)',
  /** Igual que en el hero: 1280 px se vería estirado en pantallas grandes/Retina. */
  hdQuery: '(min-width: 1280px), (min-width: 1024px) and (min-resolution: 2dppx)',
} as const
