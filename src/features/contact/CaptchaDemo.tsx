import { useEffect, useState } from 'react'
import { cx } from '@/lib/cx'

/** Tiempo de la «comprobación» simulada. */
export const VERIFY_MS = 900

interface CaptchaDemoProps {
  readonly id: string
  readonly content: { readonly label: string; readonly verifying: string; readonly verified: string; readonly note: string }
}

/**
 * Captcha PROVISIONAL, solo para mostrar el diseño: casilla obligatoria que
 * simula una comprobación y queda marcada. No verifica nada ni lo comprueba
 * la API. Se sustituirá por un servicio real (Cloudflare Turnstile o Friendly
 * Captcha; ver docs/87-contact-form.md).
 */
export function CaptchaDemo({ id, content }: CaptchaDemoProps) {
  const [state, setState] = useState<'idle' | 'verifying' | 'verified'>('idle')

  useEffect(() => {
    if (state !== 'verifying') return
    const timer = setTimeout(() => setState('verified'), VERIFY_MS)
    return () => clearTimeout(timer)
  }, [state])

  const text = state === 'verifying' ? content.verifying : state === 'verified' ? content.verified : content.label

  return (
    <div className="flex items-center justify-between gap-4 rounded-2xl border border-line bg-surface px-5 py-4">
      <label htmlFor={id} className="flex cursor-pointer items-center gap-3 text-body">
        <span className="relative grid size-7 place-items-center">
          <input
            id={id}
            type="checkbox"
            name="captcha"
            required
            checked={state === 'verified'}
            disabled={state === 'verifying'}
            onChange={() => setState(state === 'idle' ? 'verifying' : 'idle')}
            className="peer size-7 cursor-pointer appearance-none rounded-lg border-2 border-ink-muted bg-paper checked:border-ink checked:bg-ink"
          />
          <span
            aria-hidden="true"
            className={cx(
              'pointer-events-none absolute text-paper',
              state === 'verifying' && 'size-5 animate-spin rounded-full border-2 border-ink border-t-transparent',
            )}
          >
            {state === 'verified' ? '✓' : ''}
          </span>
        </span>
        <span aria-live="polite">{text}</span>
      </label>
      <span className="text-right text-caption text-ink-muted">{content.note}</span>
    </div>
  )
}
