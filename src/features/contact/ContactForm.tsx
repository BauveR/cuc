import { useId, useRef, type FormEvent } from 'react'
import type { ContactFormContent, Service } from '@/content/site'
import { LINK_VARIANTS } from '@/components/ui/SafeLink'
import { ChoiceChips } from './ChoiceChips'
import { ContactField, FIELD } from './ContactField'
import { Turnstile } from './Turnstile'
import { useContactSubmit, type ContactField as Field } from './useContactSubmit'
import { fill, useLiveValidation } from './useLiveValidation'
import { LIMITS } from './validation'

interface ContactFormProps {
  readonly content: ContactFormContent
  /** Opciones de los chips de servicio. */
  readonly services: readonly Service[]
}

const CARD = 'border-t border-white/25 pt-8'
const NOTE = 'text-caption text-white/70'

/**
 * Formulario de contacto → /api/contact (Resend), sobre el panel violeta de la
 * lámina (ClosingSection): campos translúcidos con etiqueta encima, chips para servicio y
 * mercado, Cloudflare Turnstile (anti-spam) y botón en píldora. Valida en el
 * navegador con los límites de la API (useLiveValidation: al salir de cada
 * campo y al enviar, foco al primer error, erratas del email) y la API tiene la
 * última palabra. Estado anunciado en una región aria-live.
 */
export function ContactForm({ content, services }: ContactFormProps) {
  const id = useId()
  const formRef = useRef<HTMLFormElement>(null)
  const { status, submit, failures } = useContactSubmit()
  const live = useLiveValidation(content.checks)
  const server = status.kind === 'invalid' ? status.fields : []
  const error = (field: Field) => live.errors[field] ?? (server.includes(field) && !live.edited.has(field) ? content.fieldErrors[field] : undefined)
  const sending = status.kind === 'sending'

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (live.validateAll(event.currentTarget)) void submit(event.currentTarget)
  }

  if (status.kind === 'sent') {
    return (
      <div role="status" className={`${CARD} flex flex-col gap-2`}>
        <p className="text-title font-semibold">{content.sent.title}</p>
        <p className="text-body text-white/80">{content.sent.text}</p>
      </div>
    )
  }

  const blocked = Object.values(live.errors).some(Boolean)
  const message = blocked || status.kind === 'invalid' ? content.invalid : status.kind === 'error' ? content.errors[status.reason] : ''
  const text = (name: 'name' | 'company', auto: string, required = true) => (
    <ContactField id={`${id}-${name}`} label={content.labels[name]} error={error(name)}>
      {(aria) => <input id={`${id}-${name}`} name={name} required={required} maxLength={LIMITS[name][1]} autoComplete={auto} placeholder={content.placeholders[name]} className={FIELD} {...aria} />}
    </ContactField>
  )
  const suggestion = live.suggestion && (
    <p aria-live="polite" className={NOTE}>
      <button type="button" onClick={() => live.accept(formRef.current)} className="underline underline-offset-4 hover:text-white">
        {fill(content.checks.suggest, { email: live.suggestion })}
      </button>
    </p>
  )
  const counter = <p aria-hidden="true" className={`${NOTE} text-right tabular-nums`}>{fill(content.checks.counter, { count: live.counts.message ?? 0, max: LIMITS.message[1] })}</p>

  return (
    <form ref={formRef} noValidate onSubmit={onSubmit} onBlur={live.onBlur} onInput={live.onInput} onPointerDown={live.onPointerDown} aria-busy={sending} className={`${CARD} relative grid gap-6 md:grid-cols-2`}>
      {text('name', 'name')}
      <ContactField id={`${id}-email`} label={content.labels.email} error={error('email')} extra={suggestion}>
        {(aria) => <input id={`${id}-email`} name="email" type="email" required maxLength={LIMITS.email[1]} autoComplete="email" inputMode="email" spellCheck={false} placeholder={content.placeholders.email} className={FIELD} {...aria} />}
      </ContactField>
      <div className="md:col-span-2">{text('company', 'organization', false)}</div>
      <div className="md:col-span-2">
        <ChoiceChips legend={content.services.legend} name="services" type="checkbox" choices={services.map((s) => ({ value: s.id, label: s.name }))} />
      </div>
      <div className="md:col-span-2">
        <ChoiceChips legend={content.market.legend} name="market" type="radio" defaultValue="es" choices={(['es', 'mx'] as const).map((m) => ({ value: m, label: content.market[m] }))} />
      </div>
      <div className="md:col-span-2">
        <ContactField id={`${id}-message`} label={content.labels.message} error={error('message')} extra={counter}>
          {(aria) => <textarea id={`${id}-message`} name="message" required maxLength={LIMITS.message[1]} rows={4} placeholder={content.placeholders.message} className={`${FIELD} resize-y`} {...aria} />}
        </ContactField>
      </div>
      {/* Campo trampa: fuera de pantalla y fuera del orden de tabulación. */}
      <div aria-hidden="true" className="absolute -left-[9999px] size-px overflow-hidden">
        <label htmlFor={`${id}-website`}>{content.honeypot}</label>
        <input id={`${id}-website`} name="website" tabIndex={-1} autoComplete="off" />
      </div>
      {/* Verificación y botón en la misma fila, alineados con el widget (65 px de alto). */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between md:col-span-2">
        <Turnstile content={content.captcha} resetKey={failures} />
        <button type="submit" disabled={sending} className={`${LINK_VARIANTS.inverse} min-h-[65px] shrink-0 px-10 disabled:opacity-60`}>{sending ? content.sending : content.submit}</button>
      </div>
      <p className={`max-w-xl md:col-span-2 ${NOTE}`}>{content.privacy}</p>
      <p role="status" aria-live="polite" className="text-body text-on-plate-error empty:hidden md:col-span-2">{message}</p>
    </form>
  )
}
