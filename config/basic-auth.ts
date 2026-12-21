import { createHash, timingSafeEqual } from 'node:crypto'

/**
 * Comprobación de HTTP Basic Auth para la ruta privada /admin/ (middleware de
 * Vercel). Las credenciales viven solo en variables de entorno del hosting.
 */
export interface Credentials {
  readonly user: string
  readonly password: string
}

/** Lee ADMIN_USER y ADMIN_PASSWORD; sin ambas, el admin queda cerrado. */
export const credentialsFrom = (env: Readonly<Record<string, string | undefined>>): Credentials | null => {
  const user = env['ADMIN_USER'] ?? ''
  const password = env['ADMIN_PASSWORD'] ?? ''
  return user && password ? { user, password } : null
}

/** Compara en tiempo constante (hash previo: longitudes iguales siempre). */
const same = (a: string, b: string): boolean =>
  timingSafeEqual(createHash('sha256').update(a).digest(), createHash('sha256').update(b).digest())

export const isAuthorized = (header: string | null, creds: Credentials): boolean => {
  if (!header?.startsWith('Basic ')) return false
  const decoded = Buffer.from(header.slice(6), 'base64').toString('utf8')
  const sep = decoded.indexOf(':')
  if (sep < 0) return false
  // Ambas comparaciones siempre: no revelar cuál de las dos falló.
  const userOk = same(decoded.slice(0, sep), creds.user)
  const passOk = same(decoded.slice(sep + 1), creds.password)
  return userOk && passOk
}

export const unauthorized = (): Response =>
  new Response('Acceso restringido.', {
    status: 401,
    headers: { 'WWW-Authenticate': 'Basic realm="admin", charset="UTF-8"', 'Cache-Control': 'no-store' },
  })

export const notConfigured = (): Response =>
  new Response('Administrador no configurado.', { status: 503, headers: { 'Cache-Control': 'no-store' } })
