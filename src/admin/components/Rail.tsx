import { ui } from '@/content/es/budget'

export const VIEWS = ['overview', 'plans', 'extras', 'clients', 'quote'] as const
export type View = (typeof VIEWS)[number]

interface RailProps {
  readonly view: View
  readonly onChange: (view: View) => void
}

/** Navegación entre secciones: barra horizontal en móvil, columna fija en escritorio. */
export function Rail({ view, onChange }: RailProps) {
  return (
    <nav
      aria-label={ui.nav.label}
      className="no-print glass flex gap-1 overflow-x-auto p-2 md:sticky md:top-8 md:h-fit md:flex-col md:p-3"
    >
      <p className="serif hidden px-4 pt-3 pb-6 text-title md:block">{ui.brand}</p>
      {VIEWS.map((id, index) => (
        <button
          key={id}
          type="button"
          className="rail-item"
          aria-current={view === id ? 'page' : undefined}
          onClick={() => onChange(id)}
        >
          <span aria-hidden="true" className="figure text-caption">
            {String(index + 1).padStart(2, '0')}
          </span>
          {ui.nav.items[id]}
        </button>
      ))}
    </nav>
  )
}
