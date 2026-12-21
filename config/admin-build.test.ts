import { describe, expect, it } from 'vitest'
import { assetFileNames, chunkFileNames, entryFileNames, pageInputs } from './admin-build.ts'

describe('build multipágina del admin', () => {
  it('declara la web y el admin como entradas', () => {
    expect(pageInputs('/r')).toEqual({ main: '/r/index.html', admin: '/r/admin/index.html' })
  })

  it('emite bajo /admin/assets lo exclusivo del admin', () => {
    expect(entryFileNames({ name: 'admin' })).toBe('admin/assets/[name]-[hash].js')
    expect(chunkFileNames({ name: 'x', moduleIds: ['/p/src/content/es/budget/plans.ts'] })).toMatch(/^admin\//)
    expect(assetFileNames({ names: ['admin.css'] })).toBe('admin/assets/[name]-[hash][extname]')
  })

  it('deja público lo compartido con la web', () => {
    expect(entryFileNames({ name: 'main' })).toBe('assets/[name]-[hash].js')
    expect(chunkFileNames({ name: 'vendor-react', moduleIds: ['/p/node_modules/react/index.js'] })).toMatch(/^assets\//)
    expect(assetFileNames({})).toBe('assets/[name]-[hash][extname]')
  })
})
