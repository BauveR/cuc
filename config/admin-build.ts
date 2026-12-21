/**
 * Build multipágina: la web pública (index.html) y el administrador
 * (admin/index.html). Todo lo exclusivo del admin se emite bajo /admin/assets/
 * para que el middleware de Vercel (matcher /admin/:path*) lo proteja entero.
 */
interface ChunkLike {
  readonly name: string
  readonly moduleIds?: readonly string[]
}
interface AssetLike {
  readonly names?: readonly string[]
  readonly originalFileNames?: readonly string[]
}

const PRIVATE = ['/src/admin/', '/src/content/es/budget/', '/admin/index.html']
const isPrivateChunk = (chunk: ChunkLike): boolean =>
  chunk.name === 'admin' || (chunk.moduleIds ?? []).some((id) => PRIVATE.some((p) => id.includes(p)))
const isPrivateAsset = (asset: AssetLike): boolean =>
  [...(asset.names ?? []), ...(asset.originalFileNames ?? [])].some((n) => n.startsWith('admin') || n.includes('/admin/'))

const dir = (isPrivate: boolean): string => (isPrivate ? 'admin/assets' : 'assets')

export const pageInputs = (root: string): Record<string, string> => ({
  main: `${root}/index.html`,
  admin: `${root}/admin/index.html`,
})

export const entryFileNames = (chunk: ChunkLike): string => `${dir(isPrivateChunk(chunk))}/[name]-[hash].js`
export const chunkFileNames = entryFileNames
export const assetFileNames = (asset: AssetLike): string => `${dir(isPrivateAsset(asset))}/[name]-[hash][extname]`
