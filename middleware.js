// @ts-check
/**
 * Middleware de Vercel: protege el administrador (/admin y sus assets) con
 * HTTP Basic Auth. JavaScript ESM sin dependencias ni paso de compilación, y
 * solo APIs web estándar (atob, Web Crypto), para cualquier runtime de Vercel.
 * Credenciales en ADMIN_USER / ADMIN_PASSWORD; sin ellas responde 503.
 */
export const config = { matcher: ['/admin', '/admin/:path*'] }

const NO_STORE = { 'Cache-Control': 'no-store' }

/** Equivale a `next()` de @vercel/functions: deja pasar la petición. */
const pass = () => new Response(null, { headers: { 'x-middleware-next': '1', 'Cache-Control': 'private, no-store' } })

export const unauthorized = () =>
  new Response('Acceso restringido.', {
    status: 401,
    headers: { ...NO_STORE, 'WWW-Authenticate': 'Basic realm="admin", charset="UTF-8"' },
  })

export const notConfigured = () => new Response('Administrador no configurado.', { status: 503, headers: NO_STORE })

/** @param {string} text */
const digest = async (text) => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)))

/** Igualdad en tiempo constante sobre hashes de longitud fija. @param {string} a @param {string} b */
const same = async (a, b) => {
  const [x, y] = await Promise.all([digest(a), digest(b)])
  let diff = 0
  for (let i = 0; i < x.length; i += 1) diff |= (x[i] ?? 0) ^ (y[i] ?? 0)
  return diff === 0
}

/** @param {string} header @returns {string | null} */
const decode = (header) => {
  try {
    return new TextDecoder().decode(Uint8Array.from(atob(header.slice(6)), (c) => c.charCodeAt(0)))
  } catch {
    return null
  }
}

/** @param {string | null} header @param {string} user @param {string} password */
export const isAuthorized = async (header, user, password) => {
  if (!header?.startsWith('Basic ')) return false
  const decoded = decode(header)
  const sep = decoded?.indexOf(':') ?? -1
  if (!decoded || sep < 0) return false
  // Ambas comparaciones siempre: no revelar cuál de las dos falló.
  const [userOk, passOk] = await Promise.all([same(decoded.slice(0, sep), user), same(decoded.slice(sep + 1), password)])
  return userOk && passOk
}

/** @param {Request} request @param {Readonly<Record<string, string | undefined>>} env */
export const guard = async (request, env) => {
  const user = env['ADMIN_USER'] ?? ''
  const password = env['ADMIN_PASSWORD'] ?? ''
  if (!user || !password) return notConfigured()
  if (!(await isAuthorized(request.headers.get('authorization'), user, password))) return unauthorized()
  return pass()
}

/** @type {{ process?: { env: Record<string, string | undefined> } }} */
const runtime = globalThis
/** @param {Request} request */
export default function middleware(request) {
  return guard(request, runtime.process?.env ?? {})
}
