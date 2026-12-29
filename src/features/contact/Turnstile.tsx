import { useEffect, useRef, useState } from 'react'
import { loadTurnstile, siteKey, TOKEN_FIELD } from './turnstileApi'

interface TurnstileProps {
  readonly content: { readonly label: string; readonly note: string; readonly failed: string }
  /** Cambia tras un envío fallido: el token es de un solo uso, se pide otro. */
  readonly resetKey: number
}

/**
 * Widget de Cloudflare Turnstile dentro del formulario: añade un campo oculto
 * (`turnstile`) con el token que /api/contact verifica con Cloudflare. Casi
 * siempre pasa solo, sin pedir nada; si duda, muestra una casilla. Sin clave
 * configurada (producción sin VITE_TURNSTILE_SITE_KEY) no pinta nada y la API
 * rechaza el envío: falla cerrado.
 */
export function Turnstile({ content, resetKey }: TurnstileProps) {
  const box = useRef<HTMLDivElement>(null)
  const widget = useRef<string | null>(null)
  const [failed, setFailed] = useState(false)
  const key = siteKey()

  useEffect(() => {
    const el = box.current
    if (!el || !key) return
    let cancelled = false
    loadTurnstile()
      .then((api) => {
        if (cancelled) return
        widget.current = api.render(el, {
          sitekey: key,
          'response-field-name': TOKEN_FIELD,
          theme: 'light',
          language: 'es',
          'error-callback': () => setFailed(true),
          callback: () => setFailed(false),
        })
      })
      .catch(() => !cancelled && setFailed(true))
    return () => {
      cancelled = true
      if (widget.current) window.turnstile?.remove(widget.current)
      widget.current = null
    }
  }, [key])

  useEffect(() => {
    if (resetKey > 0 && widget.current) window.turnstile?.reset(widget.current)
  }, [resetKey])

  if (!key) return null
  return (
    <div role="group" aria-label={content.label} className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
      <div ref={box} className="min-h-[65px]" />
      <p className="text-caption text-ink-muted" aria-live="polite">
        {failed ? content.failed : content.note}
      </p>
    </div>
  )
}
