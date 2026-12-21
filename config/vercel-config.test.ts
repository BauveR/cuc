import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { securityHeaders } from './security-headers.ts'

interface Rule {
  source: string
  headers: { key: string; value: string }[]
}
const vercel = JSON.parse(readFileSync(resolve(process.cwd(), 'vercel.json'), 'utf8')) as { headers: Rule[] }
const rule = (source: string): Record<string, string> =>
  Object.fromEntries((vercel.headers.find((r) => r.source === source)?.headers ?? []).map((h) => [h.key, h.value]))

describe('vercel.json', () => {
  it('replica exactamente las cabeceras de producción', () => {
    expect(rule('/(.*)')).toEqual(securityHeaders({ dev: false }))
  })

  it('marca el admin como no indexable', () => {
    expect(rule('/admin/(.*)')['X-Robots-Tag']).toBe('noindex, nofollow')
  })
})
