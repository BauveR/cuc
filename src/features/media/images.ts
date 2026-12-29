import type { ImageId } from '@/content/site'

/** Anchos generados para cada imagen (AVIF + WebP, sin metadatos EXIF). */
export const IMAGE_WIDTHS = [640, 1280, 1920] as const

interface ImageMeta {
  /** Dimensiones de la versión mayor (proporción para width/height → CLS 0). */
  readonly width: number
  readonly height: number
  /** Anchos generados si el original es menor de 1920 (no se amplía). */
  readonly widths?: readonly number[]
}

/**
 * Catálogo de imágenes servidas desde /public/images (CSP img-src 'self').
 * Fuente: Pexels (licencia Pexels) y fotos propias. Créditos en docs/CREDITS.md.
 */
export const IMAGES: Readonly<Record<ImageId, ImageMeta>> = {
  'city-barcelona': { width: 1920, height: 2400 },
  'city-cdmx': { width: 1920, height: 2400 },
  team: { width: 1920, height: 1281 },
  plate: { width: 1157, height: 1500, widths: [640, 1157] },
}

export type ImageFormat = 'avif' | 'webp'

export const imageUrl = (id: ImageId, width: number, format: ImageFormat): string =>
  `/images/${id}-${width}.${format}`

export const widthsOf = (id: ImageId): readonly number[] => IMAGES[id].widths ?? IMAGE_WIDTHS

/** Ancho del src de respaldo: el mayor que no pase de 1280. */
export const fallbackWidth = (id: ImageId): number => Math.max(...widthsOf(id).filter((w) => w <= 1280))

export const imageSrcSet = (id: ImageId, format: ImageFormat): string =>
  widthsOf(id).map((w) => `${imageUrl(id, w, format)} ${w}w`).join(', ')
