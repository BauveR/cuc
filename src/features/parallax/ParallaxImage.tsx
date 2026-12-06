import { useRef } from 'react'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'
import { LAYER_SIZE, PARALLAX_LAYERS, layerSrcSet, layerUrl } from './parallax.config'
import { useParallax } from './useParallax'

interface ParallaxImageProps {
  /** Describe la foto completa (las capas sueltas son decorativas). */
  readonly alt: string
  readonly sizes?: string
}

/**
 * Foto separada en capas (fondo, pared, espejo) que se desplazan a distinta
 * velocidad con el scroll → sensación de profundidad.
 * - Marco 4:5; cada capa es 2:3 (120 % del alto, centrada): el sobrante
 *   arriba y abajo es el margen que recorre sin dejar huecos.
 * - Un único nombre accesible en el marco (role="img"); las capas, alt="".
 * - AVIF → WebP con srcset; lazy (nunca es el LCP). width/height → CLS 0.
 */
export function ParallaxImage({ alt, sizes = '(min-width: 768px) 50vw, 100vw' }: ParallaxImageProps) {
  const frameRef = useRef<HTMLDivElement>(null)
  useParallax(frameRef, !usePrefersReducedMotion())

  return (
    <div ref={frameRef} role="img" aria-label={alt} className="relative aspect-[4/5] overflow-hidden bg-surface">
      {PARALLAX_LAYERS.map(({ id, depth }) => (
        <picture key={id}>
          <source type="image/avif" srcSet={layerSrcSet(id, 'avif')} sizes={sizes} />
          <img
            src={layerUrl(id, 1280, 'webp')}
            srcSet={layerSrcSet(id, 'webp')}
            sizes={sizes}
            alt=""
            width={LAYER_SIZE.width}
            height={LAYER_SIZE.height}
            loading="lazy"
            decoding="async"
            data-parallax-depth={depth}
            className="absolute inset-x-0 top-[-10%] h-[120%] w-full object-cover will-change-transform"
          />
        </picture>
      ))}
    </div>
  )
}
