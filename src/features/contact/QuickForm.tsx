import { useId, type FormEvent, type Ref } from 'react'
import type { ContactFormContent } from '@/content/site'
import { LINK_VARIANTS } from '@/components/ui/SafeLink'
import { ContactField, FIELD } from './ContactField'
import { Turnstile } from './Turnstile'
import { useContactSubmit, type ContactField as Field } from './useContactSubmit'
import { useLiveValidation } from './useLiveValidation'
import { LIMITS } from './validation'

interface QuickFormProps {
  readonly content: ContactFormContent
  /** Primer campo: recibe el foco al abrirse la burbuja. */
  readonly firstRef?: Ref<HTMLInputElement>
}

const NOTE = 'text-caption text-white/70'

/**
 * Versión corta del formulario de contacto (burbuja del hero): nombre, email y
 * mensaje, con la misma validación (useLiveValidation), Turnstile y envío a
 * /api/contact que el completo. Mercado "es" por defecto y sin servicios: la
 * API los acepta así.
 */
export function QuickForm({ content, firstRef }: QuickFormProps) {
  const id = useId()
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
      <div role="status" className="flex flex-col gap-2">
        <p className="text-title font-semibold">{content.sent.title}</p>
        <p className="text-body text-white/80">{content.sent.text}</p>
      </div>
    )
  }

  const blocked = Object.values(live.errors).some(Boolean)
  const message = blocked || status.kind === 'invalid' ? content.invalid : status.kind === 'error' ? content.errors[status.reason] : ''

  return (
    <form noValidate onSubmit={onSubmit} onBlur={live.onBlur} onInput={live.onInput} onPointerDown={live.onPointerDown} aria-busy={sending} className="relative flex flex-col gap-4">
      <ContactField id={`${id}-name`} label={content.labels.name} error={error('name')}>
        {(aria) => <input ref={firstRef} id={`${id}-name`} name="name" required maxLength={LIMITS.name[1]} autoComplete="name" placeholder={content.placeholders.name} className={FIELD} {...aria} />}
      </ContactField>
      <ContactField id={`${id}-email`} label={content.labels.email} error={error('email')}>
        {(aria) => <input id={`${id}-email`} name="email" type="email" required maxLength={LIMITS.email[1]} autoComplete="email" inputMode="email" spellCheck={false} placeholder={content.placeholders.email} className={FIELD} {...aria} />}
      </ContactField>
      <ContactField id={`${id}-message`} label={content.labels.message} error={error('message')}>
        {(aria) => <textarea id={`${id}-message`} name="message" required maxLength={LIMITS.message[1]} rows={3} placeholder={content.placeholders.message} className={`${FIELD} resize-none`} {...aria} />}
      </ContactField>
      <input type="hidden" name="market" value="es" />
      {/* Campo trampa: fuera de pantalla y fuera del orden de tabulación. */}
      <div aria-hidden="true" className="absolute -left-[9999px] size-px overflow-hidden">
        <label htmlFor={`${id}-website`}>{content.honeypot}</label>
        <input id={`${id}-website`} name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <Turnstile content={content.captcha} resetKey={failures} />
        <button type="submit" disabled={sending} className={`${LINK_VARIANTS.inverse} min-h-[65px] shrink-0 px-10 disabled:opacity-60`}>
          {sending ? content.sending : content.submit}
        </button>
      </div>
      <p className={NOTE}>{content.privacy}</p>
      <p role="status" aria-live="polite" className="text-body text-on-plate-error empty:hidden">{message}</p>
    </form>
  )
}
