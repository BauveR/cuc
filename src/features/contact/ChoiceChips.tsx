interface Choice {
  readonly value: string
  readonly label: string
}

interface ChoiceChipsProps {
  readonly legend: string
  readonly name: string
  readonly choices: readonly Choice[]
  /** checkbox: varias a la vez (servicios); radio: una sola (mercado). */
  readonly type: 'checkbox' | 'radio'
  readonly defaultValue?: string
}

/**
 * Opciones como chips en píldora: un clic en lugar de escribir. Debajo son
 * inputs nativos (teclado, lectores de pantalla y FormData sin trucos); el
 * chip refleja su estado (peer-checked) y su foco (peer-focus-visible).
 */
export function ChoiceChips({ legend, name, choices, type, defaultValue }: ChoiceChipsProps) {
  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="mb-3 text-caption font-medium uppercase tracking-wide text-white/80">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {choices.map(({ value, label }) => (
          <label key={value} className="relative cursor-pointer">
            <input
              type={type}
              name={name}
              value={value}
              defaultChecked={value === defaultValue}
              className="peer absolute inset-0 size-full cursor-pointer opacity-0"
            />
            <span className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/35 px-4 text-body text-white transition-colors peer-checked:border-white peer-checked:bg-white peer-checked:text-plate peer-hover:border-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-white">
              {label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
