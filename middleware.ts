import { next } from '@vercel/functions'
import { credentialsFrom, isAuthorized, notConfigured, unauthorized } from './config/basic-auth.ts'

/**
 * Middleware de Vercel: protege el administrador (/admin y sus assets) con
 * usuario y contraseña. Sin ADMIN_USER/ADMIN_PASSWORD en Vercel, responde 503.
 */
export const config = { matcher: ['/admin', '/admin/:path*'] }

export default function middleware(request: Request): Response {
  const creds = credentialsFrom(process.env)
  if (!creds) return notConfigured()
  if (!isAuthorized(request.headers.get('authorization'), creds)) return unauthorized()
  return next({ headers: { 'Cache-Control': 'private, no-store' } })
}
