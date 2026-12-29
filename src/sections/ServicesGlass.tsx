import { useRef } from 'react'
import type { SiteContent } from '@/content/site'
import { useGlassSequence } from '@/hooks/useGlassSequence'
import { cx } from '@/lib/cx'
import { BUBBLE, GLASS_TITLE, STACK, index } from './glass'

interface ServicesGlassProps {
  readonly content: SiteContent['services']
  /** Página de cada servicio: la afirmación enlaza a ella. */
  readonly pages: SiteContent['pages']
  readonly titleId: string
}

/**
 * Servicios sobre la escena 3D, con la distribución de la lista editorial:
 * ≥ 1024 px, titular a la izquierda y los cinco servicios apilados a la
 * derecha, despegados del borde (10vw a los lados, más aire arriba y abajo).
 * En pantallas bajas (< 860 px) se recorta el aire para que quepan los cinco.
 * Cada bloque es una burbuja de cristal (BUBBLE) que aparece con el scroll
 * (useGlassSequence). Móvil/tablet: se relevan en el mismo hueco (STACK).
 * En cada servicio manda el nombre (h3, enlaza a su página); la frase y la
 * descripción van debajo, más pequeñas.
 */
export function ServicesGlass({ content, pages, titleId }: ServicesGlassProps) {
  const ref = useRef<HTMLDivElement>(null)
  useGlassSequence(ref)

  return (
    <div
      ref={ref}
      className="absolute inset-0 grid content-end gap-3 px-gutter pt-[calc(var(--spacing-header)+var(--spacing-gutter))] pb-gutter motion-reduce:relative motion-reduce:min-h-svh lg:grid-cols-[minmax(0,4fr)_minmax(0,1fr)_minmax(0,6fr)] lg:content-center lg:items-center lg:gap-x-gutter lg:px-[10vw] lg:pt-[calc(var(--spacing-header)+3*var(--spacing-gutter))] lg:pb-[calc(3*var(--spacing-gutter))] lg:[@media(max-height:860px)]:pt-[calc(var(--spacing-header)+var(--spacing-gutter))] lg:[@media(max-height:860px)]:pb-gutter"
    >
      <header data-glass className={cx(BUBBLE, STACK, 'flex flex-col gap-3 lg:col-start-1 lg:row-start-1 lg:max-w-md lg:p-6')}>
        <p className="text-caption font-medium uppercase">{content.eyebrow}</p>
        <h2 id={titleId} className={GLASS_TITLE}>
          {content.title}
        </h2>
        <p className="text-body text-white/85">{content.intro}</p>
      </header>

      <ol className="contents lg:col-start-3 lg:row-start-1 lg:w-full lg:max-w-176 lg:justify-self-end lg:flex lg:flex-col lg:gap-3 lg:[@media(max-height:860px)]:gap-2">
        {content.items.map((service, i) => {
          const path = pages.find((p) => p.id === service.id)?.path
          return (
            <li key={service.id} data-glass className={cx(BUBBLE, STACK, 'flex flex-col gap-1 lg:px-6 lg:py-4 lg:[@media(max-height:860px)]:py-3')}>
              <h3 className="flex items-baseline gap-3 text-[length:clamp(1.3rem,1.6vw,1.85rem)] leading-[1.05] font-semibold tracking-[-0.02em]">
                <span aria-hidden="true" className="text-caption font-medium tabular-nums text-white/70">
                  {index(i)}
                </span>
                {path ? (
                  <a href={path} className="group inline-flex items-baseline gap-2 hover:underline">
                    {service.name}
                    <span aria-hidden="true" className="text-[0.6em] transition-transform group-hover:translate-x-1">
                      →
                    </span>
                  </a>
                ) : (
                  service.name
                )}
              </h3>
              <p className="text-body font-medium">{service.claim}</p>
              <p className="text-body text-white/80">{service.description}</p>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
