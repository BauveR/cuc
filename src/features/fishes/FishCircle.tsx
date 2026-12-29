import { useRef } from 'react'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'
import { FISHES, fishUrl } from './fishes.config'
import { fishWidth } from './swim'
import { useSwim } from './useSwim'

interface FishCircleProps {
  /** Describe la escena completa (cada pez suelto es decorativo). */
  readonly alt: string
}

/**
 * Tres peces que nadan en círculo con el scroll de la sección (useSwim).
 * - Marco cuadrado; cada pez centrado en su punto del círculo y girado hacia
 *   donde nada. Un único nombre accesible (role="img"); los peces, alt="".
 * - AVIF → WebP, transparentes; lazy (nunca es el LCP). width/height → CLS 0.
 */
export function FishCircle({ alt }: FishCircleProps) {
  const frameRef = useRef<HTMLDivElement>(null)
  useSwim(frameRef, !usePrefersReducedMotion())

  return (
    <div ref={frameRef} role="img" aria-label={alt} className="relative aspect-square">
      {FISHES.map((fish) => (
        <picture key={fish.id}>
          <source type="image/avif" srcSet={fishUrl(fish.id, 'avif')} />
          <img
            data-fish
            src={fishUrl(fish.id, 'webp')}
            alt=""
            width={fish.width}
            height={fish.height}
            loading="lazy"
            decoding="async"
            style={{ width: `${fishWidth(fish) * 100}%` }}
            className="absolute top-1/2 left-1/2 h-auto will-change-transform"
          />
        </picture>
      ))}
    </div>
  )
}
