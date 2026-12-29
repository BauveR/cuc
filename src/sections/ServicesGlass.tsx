import { useRef } from 'react'
import type { SiteContent } from '@/content/site'
import { useGlassSequence } from '@/hooks/useGlassSequence'
import { cx } from '@/lib/cx'
import { CELL, GLASS, GLASS_GRID, GLASS_TITLE, STACK, index } from './glass'

interface ServicesGlassProps {
  readonly content: SiteContent['services']
  /** Página de cada servicio: la afirmación enlaza a ella. */
  readonly pages: SiteContent['pages']
  readonly titleId: string
}

/**
 * Servicios sobre la escena 3D: titular + una tarjeta de cristal por servicio
 * (índice, categoría, afirmación enlazada a su página y descripción), que
 * aparecen con el scroll (useGlassSequence). El centro queda libre.
 */
export function ServicesGlass({ content, pages, titleId }: ServicesGlassProps) {
  const ref = useRef<HTMLDivElement>(null)
  useGlassSequence(ref)

  return (
    <div ref={ref} className={GLASS_GRID}>
      <header data-glass className={cx(GLASS, STACK, 'flex flex-col gap-3 lg:col-start-1 lg:row-start-2')}>
        <p className="text-caption font-medium uppercase">{content.eyebrow}</p>
        <h2 id={titleId} className={GLASS_TITLE}>
          {content.title}
        </h2>
        <p className="text-body">{content.intro}</p>
      </header>

      <ol className="contents">
        {content.items.map((service, i) => {
          const path = pages.find((p) => p.id === service.id)?.path
          return (
            <li key={service.id} data-glass className={cx(GLASS, STACK, 'flex flex-col gap-2', CELL[i % CELL.length])}>
              <p className="flex gap-3 text-caption font-medium uppercase">
                <span aria-hidden="true" className="tabular-nums">
                  {index(i)}
                </span>
                {service.name}
              </p>
              <h3 className="text-[length:clamp(1.25rem,1.6vw,1.75rem)] leading-[1.05] font-semibold tracking-[-0.02em]">
                {path ? (
                  <a href={path} className="group inline-flex items-baseline gap-2 hover:underline">
                    {service.claim}
                    <span aria-hidden="true" className="text-[0.7em] transition-transform group-hover:translate-x-1">
                      →
                    </span>
                  </a>
                ) : (
                  service.claim
                )}
              </h3>
              <p className="text-body">{service.description}</p>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
