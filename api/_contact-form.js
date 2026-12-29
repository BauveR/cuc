// @ts-check
/**
 * Validación del formulario de contacto (sin dependencias). El prefijo «_» hace
 * que Vercel no lo publique como ruta. Solo devuelve códigos: los textos que ve
 * el visitante viven en src/content.
 */

/** @typedef {{ name: string, email: string, company: string, message: string, market: 'es' | 'mx', services: string[] }} ContactForm */

/** @type {Record<'name' | 'email' | 'company' | 'message', readonly [number, number]>} */
const LIMITS = { name: [2, 80], email: [6, 254], company: [0, 120], message: [10, 2000] }
/** Servicios que se pueden marcar (ids de src/content/es/services.ts) y su nombre en el email. */
const SERVICES = { web: 'Web y desarrollo', seo: 'SEO', automation: 'Automatización', ai: 'IA aplicada', data: 'Datos y reportes' }
const EMAIL = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[a-z]{2,}$/i
// Controles salvo salto de línea y tabulador (el mensaje puede tener varias líneas).
// eslint-disable-next-line no-control-regex
const CONTROL = /[\u0000-\u0008\u000b-\u001f\u007f]/g

/** @param {unknown} value */
const clean = (value) => (typeof value === 'string' ? value.replace(CONTROL, '').trim() : '')

/**
 * @param {unknown} body
 * @returns {{ ok: true, form: ContactForm } | { ok: false, bot: boolean, fields: string[] }}
 */
export const parseContact = (body) => {
  const raw = body !== null && typeof body === 'object' ? /** @type {Record<string, unknown>} */ (body) : {}
  // Campo trampa: invisible para personas; si viene relleno, es un bot.
  if (clean(raw['website'])) return { ok: false, bot: true, fields: [] }
  const form = {
    name: clean(raw['name']).replace(/\s+/g, ' '),
    email: clean(raw['email']).toLowerCase(),
    company: clean(raw['company']).replace(/\s+/g, ' '),
    message: clean(raw['message']),
    market: /** @type {'es' | 'mx'} */ (raw['market'] === 'mx' ? 'mx' : 'es'),
    // Solo ids conocidos y sin repetir; lo demás se descarta en silencio.
    services: Array.isArray(raw['services'])
      ? [...new Set(raw['services'].filter((s) => typeof s === 'string' && Object.hasOwn(SERVICES, s)))]
      : [],
  }
  const fields = Object.entries(LIMITS)
    .filter(([key, [min, max]]) => {
      const value = form[/** @type {keyof typeof LIMITS} */ (key)]
      return value.length < min || value.length > max
    })
    .map(([key]) => key)
  if (!fields.includes('email') && !EMAIL.test(form.email)) fields.push('email')
  return fields.length ? { ok: false, bot: false, fields } : { ok: true, form }
}

/**
 * Email para el equipo: solo texto (sin HTML, nada que inyectar). La respuesta
 * va al visitante (reply_to); nunca se envía nada a su dirección desde aquí.
 * @param {ContactForm} form @param {{ from: string, to: string }} route
 */
export const contactEmail = (form, { from, to }) => ({
  from,
  to: [to],
  reply_to: form.email,
  subject: `Contacto web (${form.market.toUpperCase()}): ${form.name}`,
  text: [
    `Nombre: ${form.name}`,
    `Email: ${form.email}`,
    `Empresa: ${form.company || '—'}`,
    `Mercado: ${form.market === 'mx' ? 'México' : 'España'}`,
    `Servicios: ${form.services.map((s) => SERVICES[/** @type {keyof typeof SERVICES} */ (s)]).join(', ') || '—'}`,
    '',
    form.message,
  ].join('\n'),
})
