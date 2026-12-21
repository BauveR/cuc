import type { ReactNode } from 'react'

interface SectionHeadProps {
  readonly id: string
  readonly index: number
  readonly title: string
  readonly lead: string
  readonly aside?: ReactNode
}

/** Cabecera editorial de cada sección: número, titular con serifa y entradilla. */
export function SectionHead({ id, index, title, lead, aside }: SectionHeadProps) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-6 px-2 pt-6 pb-2">
      <div className="grid max-w-prose gap-3">
        <span className="eyebrow figure">{String(index).padStart(2, '0')}</span>
        <h1 id={id} className="serif text-headline">
          {title}
        </h1>
        <p className="text-ink-muted">{lead}</p>
      </div>
      {aside}
    </header>
  )
}
