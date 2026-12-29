import { useRef } from 'react'
import type { SiteContent } from '@/content/site'
import { useGlassSequence } from '@/hooks/useGlassSequence'
import { cx } from '@/lib/cx'

/**
 * Cristal claro (tinta sobre papel translúcido + blur): se lee igual sobre los
 * tonos pastel que sobre la escena nocturna del vídeo. Contraste comprobado
 * con el peor caso (fotograma negro) en tokens.test.ts.
 */
const GLASS =
  'rounded-2xl border border-paper/50 bg-linear-160 from-paper/80 to-paper/65 p-5 text-ink shadow-[inset_0_1px_0_rgb(255_255_255/0.6),0_24px_60px_rgb(20_20_20/0.2)] backdrop-blur-[20px] backdrop-saturate-150'

/** Móvil/tablet con animación: todas en el mismo hueco (abajo) para relevarse. */
const STACK = 'max-lg:motion-safe:col-start-1 max-lg:motion-safe:row-start-1 self-end lg:self-auto'

/** ≥ 1024 px: titular arriba a la izquierda; categorías alternando derecha/izquierda (hasta 5). */
const CELL = [
  'lg:col-start-3 lg:row-start-2',
  'lg:col-start-1 lg:row-start-3',
  'lg:col-start-3 lg:row-start-3',
  'lg:col-start-1 lg:row-start-4',
  'lg:col-start-3 lg:row-start-4',
] as const

interface IntegrationsGlassProps {
  readonly content: SiteContent['integrations']
  readonly titleId: string
}

/**
 * Contenido de Integraciones sobre el vídeo: titular + una tarjeta de cristal
 * por categoría, que aparecen con el scroll (useGlassSequence). El centro
 * queda libre para el vídeo en pantalla ancha.
 */
export function IntegrationsGlass({ content, titleId }: IntegrationsGlassProps) {
  const ref = useRef<HTMLDivElement>(null)
  useGlassSequence(ref)

  return (
    <div
      ref={ref}
      className="absolute inset-0 grid content-end gap-3 px-gutter pt-[calc(var(--spacing-header)+var(--spacing-gutter))] pb-gutter motion-reduce:relative motion-reduce:min-h-svh lg:grid-cols-[3fr_4fr_3fr] lg:grid-rows-[1fr_repeat(3,auto)_1fr] lg:content-stretch lg:gap-x-gutter lg:gap-y-4"
    >
      <header data-glass className={cx(GLASS, STACK, 'flex flex-col gap-3 lg:col-start-1 lg:row-start-2')}>
        <p className="text-caption font-medium uppercase">{content.eyebrow}</p>
        <h2
          id={titleId}
          className="text-[length:clamp(1.75rem,2.4vw,2.75rem)] leading-[0.95] font-semibold tracking-[-0.03em]"
        >
          {content.title}
        </h2>
        <p className="text-body">{content.intro}</p>
      </header>

      {content.items.map((group, i) => (
        <div key={group.id} data-glass className={cx(GLASS, STACK, 'flex flex-col gap-3', CELL[i % CELL.length])}>
          <h3 id={`integration-${group.id}`} className="flex gap-3 text-caption font-medium uppercase">
            <span aria-hidden="true" className="tabular-nums">
              {String(i + 1).padStart(2, '0')}
            </span>
            {group.category}
          </h3>
          <ul aria-labelledby={`integration-${group.id}`} className="flex flex-wrap gap-2">
            {group.tools.map((tool) => (
              <li key={tool} className="rounded-full border border-ink/20 bg-paper/50 px-3 py-1.5 text-body">
                {tool}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  )
}
