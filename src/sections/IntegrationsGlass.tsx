import { useRef } from 'react'
import type { SiteContent } from '@/content/site'
import { useGlassSequence } from '@/hooks/useGlassSequence'
import { cx } from '@/lib/cx'
import { CELL, GLASS, GLASS_GRID, GLASS_TITLE, STACK, index } from './glass'

interface IntegrationsGlassProps {
  readonly content: SiteContent['integrations']
  readonly titleId: string
}

/**
 * Contenido de Integraciones sobre la escena 3D: titular + una tarjeta de cristal
 * por categoría, que aparecen con el scroll (useGlassSequence). El centro
 * queda libre para el vídeo en pantalla ancha.
 */
export function IntegrationsGlass({ content, titleId }: IntegrationsGlassProps) {
  const ref = useRef<HTMLDivElement>(null)
  useGlassSequence(ref)

  return (
    <div
      ref={ref}
      className={GLASS_GRID}
    >
      <header data-glass className={cx(GLASS, STACK, 'flex flex-col gap-3 lg:col-start-1 lg:row-start-2')}>
        <p className="text-caption font-medium uppercase">{content.eyebrow}</p>
        <h2 id={titleId} className={GLASS_TITLE}>
          {content.title}
        </h2>
        <p className="text-body">{content.intro}</p>
      </header>

      {content.items.map((group, i) => (
        <div key={group.id} data-glass className={cx(GLASS, STACK, 'flex flex-col gap-3', CELL[i % CELL.length])}>
          <h3 id={`integration-${group.id}`} className="flex gap-3 text-caption font-medium uppercase">
            <span aria-hidden="true" className="tabular-nums">
              {index(i)}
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
