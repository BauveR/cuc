import type { ReactNode } from 'react'

interface ContactFieldProps {
  readonly id: string
  readonly label: string
  readonly error?: string | undefined
  /** Debajo del aviso: contador, sugerencia… */
  readonly extra?: ReactNode
  /** Recibe aria-invalid y aria-describedby ya calculados. */
  readonly children: (aria: { 'aria-invalid'?: true; 'aria-describedby'?: string }) => ReactNode
}

/**
 * Campo sobre el violeta de la lámina: relleno blanco translúcido, sin
 * esquinas redondeadas (como la imagen); al enfocar se aclara, borde blanco y
 * halo; con error, borde y texto en on-plate-error.
 */
export const FIELD =
  'w-full border border-white/25 bg-white/10 px-5 py-4 text-body text-white transition-[background-color,border-color,box-shadow] placeholder:text-white/55 hover:border-white/50 focus:border-white focus:bg-white/15 focus:shadow-[0_0_0_4px_rgb(255_255_255/0.15)] focus:outline-none aria-invalid:border-on-plate-error'

/** Etiqueta siempre visible encima + control + error enlazado (aria-describedby). */
export function ContactField({ id, label, error, extra, children }: ContactFieldProps) {
  const errorId = `${id}-error`
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-caption font-medium uppercase tracking-wide text-white/80">
        {label}
      </label>
      {children(error ? { 'aria-invalid': true, 'aria-describedby': errorId } : {})}
      {error && (
        <p id={errorId} className="text-caption text-on-plate-error">
          {error}
        </p>
      )}
      {extra}
    </div>
  )
}
