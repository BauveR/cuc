import { useId, type FormEvent } from 'react'
import type { ContactFormContent, Service } from '@/content/site'
import { LINK_VARIANTS } from '@/components/ui/SafeLink'
import { ChoiceChips } from './ChoiceChips'
import { ContactField, FIELD } from './ContactField'
import { Turnstile } from './Turnstile'
import { useContactSubmit, type ContactField as Field } from './useContactSubmit'

interface ContactFormProps {
  readonly content: ContactFormContent
  /** Opciones de los chips de servicio. */
  readonly services: readonly Service[]
}

const CARD = 'rounded-[2rem] border border-line bg-paper p-6 shadow-[0_24px_60px_rgb(20_20_20/0.08)] md:p-8'

/**
 * Formulario de contacto → /api/contact (Resend), en una tarjeta redondeada:
 * una columna, campos rellenos con etiqueta encima, chips para servicio y
 * mercado, Cloudflare Turnstile (anti-spam) y botón en píldora. El navegador valida primero
 * (required, type=email, longitudes = las de la API) y la API tiene la última
 * palabra. Estado anunciado en una región aria-live.
 */
export function ContactForm({ content, services }: ContactFormProps) {
  const id = useId()
  const { status, submit, failures } = useContactSubmit()
  const invalid = status.kind === 'invalid' ? status.fields : []
  const error = (field: Field) => (invalid.includes(field) ? content.fieldErrors[field] : undefined)
  const sending = status.kind === 'sending'

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    void submit(event.currentTarget)
  }

  if (status.kind === 'sent') {
    return (
      <div role="status" className={`${CARD} flex flex-col gap-2`}>
        <p className="text-title font-semibold">{content.sent.title}</p>
        <p className="text-body text-ink-muted">{content.sent.text}</p>
      </div>
    )
  }

  const message = status.kind === 'invalid' ? content.invalid : status.kind === 'error' ? content.errors[status.reason] : ''
  const text = (name: 'name' | 'company', min: number, max: number, auto: string, required = true) => (
    <ContactField id={`${id}-${name}`} label={content.labels[name]} error={error(name)}>
      {(aria) => (
        <input id={`${id}-${name}`} name={name} required={required} minLength={min || undefined} maxLength={max} autoComplete={auto} placeholder={content.placeholders[name]} className={FIELD} {...aria} />
      )}
    </ContactField>
  )

  return (
    <form onSubmit={onSubmit} aria-busy={sending} className={`${CARD} relative grid gap-6 md:grid-cols-2`}>
      {text('name', 2, 80, 'name')}
      <ContactField id={`${id}-email`} label={content.labels.email} error={error('email')}>
        {(aria) => <input id={`${id}-email`} name="email" type="email" required maxLength={254} autoComplete="email" placeholder={content.placeholders.email} className={FIELD} {...aria} />}
      </ContactField>
      <div className="md:col-span-2">{text('company', 0, 120, 'organization', false)}</div>
      <div className="md:col-span-2">
        <ChoiceChips legend={content.services.legend} name="services" type="checkbox" choices={services.map((s) => ({ value: s.id, label: s.name }))} />
      </div>
      <div className="md:col-span-2">
        <ChoiceChips legend={content.market.legend} name="market" type="radio" defaultValue="es" choices={(['es', 'mx'] as const).map((m) => ({ value: m, label: content.market[m] }))} />
      </div>
      <div className="md:col-span-2">
        <ContactField id={`${id}-message`} label={content.labels.message} error={error('message')}>
          {(aria) => <textarea id={`${id}-message`} name="message" required minLength={10} maxLength={2000} rows={4} placeholder={content.placeholders.message} className={`${FIELD} resize-y`} {...aria} />}
        </ContactField>
      </div>
      {/* Campo trampa: fuera de pantalla y fuera del orden de tabulación. */}
      <div aria-hidden="true" className="absolute -left-[9999px] size-px overflow-hidden">
        <label htmlFor={`${id}-website`}>{content.honeypot}</label>
        <input id={`${id}-website`} name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <div className="md:col-span-2">
        <Turnstile content={content.captcha} resetKey={failures} />
      </div>
      <div className="flex flex-col gap-3 md:col-span-2 md:flex-row md:items-center md:justify-between">
        <p className="text-caption text-ink-muted">{content.privacy}</p>
        <button type="submit" disabled={sending} className={`${LINK_VARIANTS.primary} min-h-14 px-8 disabled:opacity-60`}>
          {sending ? content.sending : content.submit}
        </button>
      </div>
      <p role="status" aria-live="polite" className="text-body text-accent empty:hidden md:col-span-2">
        {message}
      </p>
    </form>
  )
}
