import { useRef, useState, type FocusEvent, type FormEvent, type PointerEvent } from 'react'
import type { ContactFormContent } from '@/content/site'
import type { ContactField } from './useContactSubmit'
import { LIMITS, checkField, suggestEmail } from './validation'

const FIELDS: readonly ContactField[] = ['name', 'email', 'company', 'message']
const isField = (name: string): name is ContactField => FIELDS.includes(name as ContactField)

/** Sustituye {clave} por su valor. */
export const fill = (text: string, values: Readonly<Record<string, string | number>>): string =>
  text.replace(/\{(\w+)\}/g, (all, key: string) => String(values[key] ?? all))

/** Campo de texto que originó el evento (los chips y el captcha no cuentan). */
const textOf = (target: EventTarget): { name: ContactField; value: string } | null =>
  (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) && isField(target.name)
    ? { name: target.name, value: target.value }
    : null

const valueOf = (form: HTMLFormElement, field: ContactField): string => {
  const el = form.elements.namedItem(field)
  return el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement ? el.value : ''
}

/**
 * Validación en el navegador con los límites de la API:
 * - cada campo se comprueba al salir de él (salvo hacia el botón de enviar); si tenía aviso, también mientras
 *   se corrige (el aviso desaparece en cuanto vale);
 * - al enviar, todos: si alguno falla, el foco va al primero y no se envía;
 * - el email propone corrección de erratas de dominio (gmial.com);
 * - lleva la cuenta de caracteres (contador del mensaje).
 * `edited` dice si el campo cambió tras el último envío (para ocultar el
 * aviso de la API, que ya no aplica).
 */
export const useLiveValidation = (checks: ContactFormContent['checks']) => {
  const [errors, setErrors] = useState<Partial<Record<ContactField, string | undefined>>>({})
  const [counts, setCounts] = useState<Partial<Record<ContactField, number>>>({})
  const [edited, setEdited] = useState<ReadonlySet<ContactField>>(new Set())
  const [suggestion, setSuggestion] = useState<string | null>(null)
  // pointerdown llega antes que blur en todos los navegadores (Safari no enfoca botones).
  const pressingSubmit = useRef(false)
  const onPointerDown = (event: PointerEvent<HTMLFormElement>) => {
    pressingSubmit.current = event.target instanceof Element && event.target.closest('button[type="submit"]') !== null
  }

  const messageFor = (field: ContactField, value: string): string | undefined => {
    const issue = checkField(field, value)
    const [min, max] = LIMITS[field]
    return issue ? fill(checks[issue], { min, max, count: value.trim().length }) : undefined
  }
  const check = (field: ContactField, value: string) =>
    setErrors((prev) => ({ ...prev, [field]: messageFor(field, value) }))

  const onBlur = (event: FocusEvent<HTMLFormElement>) => {
    const field = textOf(event.target)
    // Pulsando el botón de enviar no se avisa: el aviso movería el botón y el
    // clic se perdería; el envío ya lo comprueba todo.
    if (!field || pressingSubmit.current) return
    const { name, value } = field
    check(name, value)
    if (name === 'email') setSuggestion(checkField('email', value) ? null : suggestEmail(value))
  }

  const onInput = (event: FormEvent<HTMLFormElement>) => {
    const field = textOf(event.target)
    if (!field) return
    const { name, value } = field
    setCounts((prev) => ({ ...prev, [name]: value.length }))
    setEdited((prev) => new Set(prev).add(name))
    if (errors[name]) check(name, value)
    if (name === 'email') setSuggestion(null)
  }

  /** Comprueba todo; devuelve true si se puede enviar (si no, enfoca el primer error). */
  const validateAll = (form: HTMLFormElement): boolean => {
    const next = Object.fromEntries(FIELDS.map((f) => [f, messageFor(f, valueOf(form, f))]))
    pressingSubmit.current = false
    setErrors(next)
    setEdited(new Set())
    const first = FIELDS.find((f) => next[f])
    if (first) (form.elements.namedItem(first) as HTMLElement | null)?.focus()
    return !first
  }

  /** Aplica la corrección sugerida al campo email. */
  const accept = (form: HTMLFormElement | null) => {
    const el = form?.elements.namedItem('email')
    if (el instanceof HTMLInputElement && suggestion) el.value = suggestion
    setSuggestion(null)
    setErrors((prev) => ({ ...prev, email: undefined }))
  }

  return { errors, counts, edited, suggestion, onBlur, onInput, onPointerDown, validateAll, accept }
}
