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
      <legend className="mb-3 pl-1 text-caption font-medium">{legend}</legend>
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
            <span className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-paper px-4 text-body transition-colors peer-checked:border-ink peer-checked:bg-ink peer-checked:text-paper peer-hover:border-ink peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent">
              {label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
