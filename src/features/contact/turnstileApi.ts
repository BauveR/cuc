/**
 * Cloudflare Turnstile (captcha sin cookies de seguimiento). Carga el script
 * oficial una sola vez y en modo explícito (lo pinta Turnstile.tsx).
 * Clave pública: VITE_TURNSTILE_SITE_KEY (puede ir en el bundle). En
 * desarrollo, sin ella, la clave de pruebas de Cloudflare (siempre pasa).
 * La clave secreta solo vive en Vercel (api/_turnstile.js).
 */
export const TURNSTILE_ORIGIN = 'https://challenges.cloudflare.com'
const SCRIPT = `${TURNSTILE_ORIGIN}/turnstile/v0/api.js?render=explicit`
/** Clave de pruebas pública de Cloudflare: el widget siempre pasa (solo dev/tests). */
export const TEST_SITE_KEY = '1x00000000000000000000AA'
/** Nombre del campo con el token en el formulario (lo lee /api/contact). */
export const TOKEN_FIELD = 'turnstile'

export const siteKey = (env: { readonly VITE_TURNSTILE_SITE_KEY?: string; readonly DEV?: boolean } = import.meta.env): string =>
  env.VITE_TURNSTILE_SITE_KEY || (env.DEV ? TEST_SITE_KEY : '')

export interface TurnstileApi {
  render: (el: HTMLElement, options: Record<string, unknown>) => string
  reset: (id: string) => void
  remove: (id: string) => void
}

declare global {
  interface Window {
    turnstile?: TurnstileApi
  }
}

let loading: Promise<TurnstileApi> | null = null

/** Promesa del API de Turnstile (inyecta el script la primera vez). */
export const loadTurnstile = (): Promise<TurnstileApi> => {
  if (window.turnstile) return Promise.resolve(window.turnstile)
  loading ??= new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = SCRIPT
    script.async = true
    script.onload = () => (window.turnstile ? resolve(window.turnstile) : reject(new Error('turnstile')))
    script.onerror = () => {
      loading = null
      reject(new Error('turnstile'))
    }
    document.head.append(script)
  })
  return loading
}
