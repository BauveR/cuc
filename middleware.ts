/**
 * Middleware de Vercel: protege el administrador (/admin y sus assets) con
 * HTTP Basic Auth. Sin dependencias y solo con APIs web estándar (atob, Web
 * Crypto) para funcionar en cualquier runtime de Vercel. Las credenciales
 * viven en ADMIN_USER / ADMIN_PASSWORD; sin ellas responde 503 (falla cerrado).
 */
export const config = { matcher: ['/admin', '/admin/:path*'] }

const NO_STORE = { 'Cache-Control': 'no-store' }

/** Equivale a `next()` de @vercel/functions: deja pasar la petición al archivo estático. */
const pass = (): Response =>
  new Response(null, { headers: { 'x-middleware-next': '1', 'Cache-Control': 'private, no-store' } })

export const unauthorized = (): Response =>
  new Response('Acceso restringido.', {
    status: 401,
    headers: { ...NO_STORE, 'WWW-Authenticate': 'Basic realm="admin", charset="UTF-8"' },
  })

export const notConfigured = (): Response =>
  new Response('Administrador no configurado.', { status: 503, headers: NO_STORE })

const digest = async (text: string): Promise<Uint8Array> =>
  new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)))

/** Igualdad en tiempo constante sobre hashes de longitud fija. */
const same = async (a: string, b: string): Promise<boolean> => {
  const [x, y] = await Promise.all([digest(a), digest(b)])
  let diff = 0
  for (let i = 0; i < x.length; i += 1) diff |= (x[i] ?? 0) ^ (y[i] ?? 0)
  return diff === 0
}

const decode = (header: string): string | null => {
  try {
    const bytes = Uint8Array.from(atob(header.slice(6)), (c) => c.charCodeAt(0))
    return new TextDecoder().decode(bytes)
  } catch {
    return null
  }
}

export const isAuthorized = async (header: string | null, user: string, password: string): Promise<boolean> => {
  if (!header?.startsWith('Basic ')) return false
  const decoded = decode(header)
  const sep = decoded?.indexOf(':') ?? -1
  if (!decoded || sep < 0) return false
  // Ambas comparaciones siempre: no revelar cuál de las dos falló.
  const [userOk, passOk] = await Promise.all([same(decoded.slice(0, sep), user), same(decoded.slice(sep + 1), password)])
  return userOk && passOk
}

type Env = Readonly<Record<string, string | undefined>>

export const guard = async (request: Request, env: Env): Promise<Response> => {
  const user = env['ADMIN_USER'] ?? ''
  const password = env['ADMIN_PASSWORD'] ?? ''
  if (!user || !password) return notConfigured()
  if (!(await isAuthorized(request.headers.get('authorization'), user, password))) return unauthorized()
  return pass()
}

export default function middleware(request: Request): Promise<Response> {
  return guard(request, typeof process === 'undefined' ? {} : process.env)
}
