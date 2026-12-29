// @ts-check
/**
 * Verificación de Cloudflare Turnstile en el servidor. El prefijo «_» hace que
 * Vercel no lo publique como ruta. La clave secreta llega del entorno
 * (TURNSTILE_SECRET_KEY, solo en Vercel); el token es de un solo uso.
 */
export const SITEVERIFY = 'https://challenges.cloudflare.com/turnstile/v0/siteverify'
/** Los tokens de Turnstile no pasan de 2048 caracteres. */
const MAX_TOKEN = 2048

/**
 * @param {unknown} token Valor del campo `turnstile` del formulario.
 * @param {string} secret
 * @param {string} ip IP del visitante (ayuda a Cloudflare a decidir).
 * @param {typeof fetch} send
 * @returns {Promise<boolean>} true solo si Cloudflare confirma que es una persona.
 */
export const verifyHuman = async (token, secret, ip, send) => {
  if (typeof token !== 'string' || !token || token.length > MAX_TOKEN) return false
  const body = new URLSearchParams({ secret, response: token })
  if (ip !== 'unknown') body.set('remoteip', ip)
  const res = await send(SITEVERIFY, { method: 'POST', body }).catch(() => null)
  if (!res?.ok) return false
  const data = /** @type {{ success?: unknown } | null} */ (await res.json().catch(() => null))
  return data?.success === true
}
