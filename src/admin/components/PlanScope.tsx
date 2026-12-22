import type { Plan } from '@/content/budget-types'

interface PlanScopeProps {
  readonly plan: Plan
  /** card: ficha del catálogo (una columna). document: propuesta (dos columnas si cabe). */
  readonly variant: 'card' | 'document'
}

const twoCols = 'md:grid-cols-2 print:grid-cols-2'
const span = 'md:col-span-2 print:col-span-2'

function List({ items, variant }: { readonly items: readonly string[]; readonly variant: PlanScopeProps['variant'] }) {
  if (variant === 'card') {
    return (
      <ul className="grid gap-2">
        {items.map((item) => <li key={item} className="hairline border-b pb-2 last:border-0">{item}</li>)}
      </ul>
    )
  }
  // Listas cortas en una columna; en dos, un último elemento impar ocupa la fila entera.
  const wide = items.length >= 4
  return (
    <ul className={`grid gap-x-8 gap-y-2 ${wide ? twoCols : ''}`}>
      {items.map((item, i) => (
        <li key={item} className={`hairline border-t pt-2 ${wide && i === items.length - 1 && i % 2 === 0 ? span : ''}`}>
          {item}
        </li>
      ))}
    </ul>
  )
}

/** Qué incluye un paquete. Los combos se muestran por grupos, uno por paquete que lo forma. */
export function PlanScope({ plan, variant }: PlanScopeProps) {
  if (!plan.bundle?.length) return <List items={plan.includes} variant={variant} />
  return (
    <div className={`grid gap-6 ${variant === 'document' ? `${twoCols} gap-x-8` : ''}`}>
      {plan.bundle.map((part) => (
        <section key={part.name} className="grid content-start gap-2">
          <h3 className="font-medium">{part.name}</h3>
          {/* Dentro de un grupo, siempre una columna: el grupo ya es la columna. */}
          <List items={part.includes} variant="card" />
        </section>
      ))}
      {plan.includes.length > 0 && <List items={plan.includes} variant={variant} />}
    </div>
  )
}
