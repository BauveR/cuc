import { useRef } from 'react'
import type { ImageId } from '@/content/site'
import { useParallax } from '@/features/parallax/useParallax'
import { ResponsiveImage } from '@/features/media/ResponsiveImage'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'
import { cx } from '@/lib/cx'

interface CityFrameProps {
  readonly id: ImageId
  readonly alt: string
  readonly name: string
  /** Lado por el que entra (useSideEntrance). */
  readonly side: 'start' | 'end'
  /** Recorrido de la foto dentro del marco (% de su alto): más = parece más cerca. */
  readonly depth: number
  readonly className?: string
}

/**
 * Foto de ciudad 4:5 con pie. Doble movimiento: el marco entra desde su lado
 * (data-enter) y la foto se desplaza en vertical dentro del marco
 * (useParallax). La foto va ampliada al 120 % para que el recorrido
 * (≤ 10 % del alto) nunca deje ver el borde.
 * ≥ lg, estirada en su fila: nunca más baja que 4:5 (125cqw del ancho) y, si
 * la fila es más alta (los sectores de al lado), crece y la foto recorta.
 */
export function CityFrame({ id, alt, name, side, depth, className }: CityFrameProps) {
  const frameRef = useRef<HTMLDivElement>(null)
  useParallax(frameRef, !usePrefersReducedMotion())

  return (
    <figure data-enter={side} className={cx('@container flex flex-col gap-3', className)}>
      <div
        ref={frameRef}
        className="relative aspect-[4/5] overflow-hidden lg:aspect-auto lg:min-h-[125cqw] lg:flex-1"
      >
        <div data-parallax-depth={depth} className="absolute inset-0 scale-120">
          <ResponsiveImage id={id} alt={alt} sizes="(min-width: 768px) 42vw, 50vw" className="h-full" />
        </div>
      </div>
      <figcaption className={cx('text-caption font-medium uppercase', side === 'end' && 'text-right')}>
        {name}
      </figcaption>
    </figure>
  )
}
