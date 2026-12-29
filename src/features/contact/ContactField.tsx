import type { ReactNode } from 'react'

interface ContactFieldProps {
  readonly id: string
  readonly label: string
  readonly error?: string | undefined
  /** Recibe aria-invalid y aria-describedby ya calculados. */
  readonly children: (aria: { 'aria-invalid'?: true; 'aria-describedby'?: string }) => ReactNode
}

/**
 * Campo relleno (fondo suave, sin borde) muy redondeado: al enfocar pasa a
 * papel con borde de tinta y un halo; con error, borde de acento.
 */
export const FIELD =
  'w-full rounded-2xl border border-transparent bg-surface px-5 py-4 text-body text-ink transition-[background-color,border-color,box-shadow] placeholder:text-ink-muted/70 hover:bg-line/50 focus:border-ink focus:bg-paper focus:shadow-[0_0_0_4px_rgb(20_20_20/0.08)] focus:outline-none aria-invalid:border-accent'

/** Etiqueta siempre visible encima + control + error enlazado (aria-describedby). */
export function ContactField({ id, label, error, children }: ContactFieldProps) {
  const errorId = `${id}-error`
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="pl-1 text-caption font-medium">
        {label}
      </label>
      {children(error ? { 'aria-invalid': true, 'aria-describedby': errorId } : {})}
      {error && (
        <p id={errorId} className="pl-1 text-caption text-accent">
          {error}
        </p>
      )}
    </div>
  )
}
