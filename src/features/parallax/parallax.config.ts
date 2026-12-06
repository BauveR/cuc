import type { ImageFormat } from '@/features/media/images'

/** Anchos generados por scripts/split-parallax-layers.py (2:3, 1920×2880 máx.). */
export const PARALLAX_WIDTHS = [640, 1280, 1920] as const

export type LayerId = 'back' | 'wall' | 'front'

export interface ParallaxLayer {
  readonly id: LayerId
  /**
   * Recorrido vertical en % del alto de la capa (de +depth a −depth mientras
   * la imagen cruza el viewport). Negativo = va más lenta que el scroll (lejos).
   * |depth| ≤ 8: la capa sobresale un 8,3 % por arriba y por abajo del marco.
   */
  readonly depth: number
}

/**
 * De atrás adelante. Separación moderada a propósito: lo que destapa el
 * desplazamiento es relleno reconstruido (difuso), así que se ve poco.
 */
export const PARALLAX_LAYERS: readonly ParallaxLayer[] = [
  { id: 'back', depth: -2 },
  { id: 'wall', depth: 1 },
  { id: 'front', depth: 3 },
]

/** Proporción de la foto (2:3) y del marco visible (4:5): sobra arriba y abajo. */
export const LAYER_SIZE = { width: 1920, height: 2880 } as const

export const layerUrl = (id: LayerId, width: number, format: ImageFormat): string =>
  `/images/parallax-${id}-${width}.${format}`

export const layerSrcSet = (id: LayerId, format: ImageFormat): string =>
  PARALLAX_WIDTHS.map((w) => `${layerUrl(id, w, format)} ${w}w`).join(', ')
