import type { CSSProperties } from 'react'
import { cx } from '@/lib/cx'

export interface PlanCardProps {
  readonly name: string
  readonly summary: string
  /** Importe principal («89 €») y su sufijo («/mes»), o un texto («Presupuesto cerrado»). */
  readonly price: string
  readonly priceSuffix?: string
  /** Líneas bajo el precio (cuotas, mantenimiento). */
  readonly terms: readonly string[]
  readonly includesLabel: string
  readonly includes: readonly string[]
  readonly action: { readonly label: string; readonly href: string }
  /** Color de acento (paleta de la escena synthwave): diferencia cada plan. */
  readonly accent: string
  readonly featured?: boolean
  readonly badge?: string
}

/**
 * Tarjeta de cristal sobre el azul noche: velo claro translúcido + blur, línea
 * y halo del color del plan arriba. La destacada (combo) lleva más velo, borde
 * más visible, etiqueta y sube un poco en ≥ xl (top relativo: GSAP anula
 * la propiedad translate al animar la entrada).
 */
export function PlanCard(props: PlanCardProps) {
  const { name, summary, price, priceSuffix, terms, includesLabel, includes, action, accent, featured, badge } = props
  return (
    <article
      data-plan
      style={{ '--plan-accent': accent } as CSSProperties}
      className={cx(
        'relative flex flex-col gap-5 overflow-hidden rounded-3xl border p-6 text-on-inverse backdrop-blur-xl backdrop-saturate-150 md:p-7',
        'shadow-[inset_0_1px_0_rgb(255_255_255/0.12),0_30px_80px_-30px_var(--plan-accent)]',
        featured ? 'border-on-inverse/35 bg-on-inverse/[0.11] xl:-top-4' : 'border-on-inverse/15 bg-on-inverse/[0.06]',
      )}
    >
      <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-(--plan-accent)" />
      <span aria-hidden="true" className="pointer-events-none absolute -top-24 left-1/2 size-48 -translate-x-1/2 rounded-full bg-(--plan-accent) opacity-25 blur-3xl" />
      <header className="relative flex flex-col gap-2">
        {badge && (
          <p className="self-start rounded-full bg-(--plan-accent) px-3 py-1 text-caption font-semibold text-night">{badge}</p>
        )}
        <h3 className="text-title font-semibold">{name}</h3>
        <p className="text-body text-on-inverse-muted">{summary}</p>
      </header>
      <div className="relative flex flex-col gap-1 border-y border-on-inverse/15 py-4">
        <p className="text-[length:clamp(1.75rem,2.4vw,2.5rem)] leading-none font-semibold tracking-[-0.03em]">
          {price}
          {priceSuffix && <span className="text-body font-normal text-on-inverse-muted">{priceSuffix}</span>}
        </p>
        {terms.map((term) => (
          <p key={term} className="text-caption text-on-inverse-muted">
            {term}
          </p>
        ))}
      </div>
      <div className="relative flex flex-1 flex-col gap-3">
        <p className="text-caption font-medium uppercase text-on-inverse-muted">{includesLabel}</p>
        <ul className="flex flex-col gap-2">
          {includes.map((item) => (
            <li key={item} className="flex gap-2 text-body">
              <span aria-hidden="true" className="mt-[0.55em] size-1.5 shrink-0 rounded-full bg-(--plan-accent)" />
              {item}
            </li>
          ))}
        </ul>
      </div>
      <a
        href={action.href}
        className={cx(
          'relative inline-flex min-h-12 items-center justify-center rounded-full px-6 text-body font-medium transition-colors',
          featured ? 'bg-on-inverse text-night hover:bg-(--plan-accent)' : 'border border-on-inverse/40 hover:bg-on-inverse hover:text-night',
        )}
      >
        {action.label}
      </a>
    </article>
  )
}
