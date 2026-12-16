/**
 * Verifica el presupuesto de los GLB del sitio (tamaño y triángulos).
 * Uso: npm run models:check  — los que aún no existen se saltan.
 */
import { existsSync, readFileSync } from 'node:fs'
import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import { MeshoptDecoder } from 'meshoptimizer'
import draco3d from 'draco3dgltf'
import { checkModel } from '../config/model-budget.ts'

const FILES = ['public/models/hero.glb', 'public/models/runner.glb', 'public/models/corazon.glb']

await MeshoptDecoder.ready
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
  'meshopt.decoder': MeshoptDecoder,
  'draco3d.decoder': await draco3d.createDecoderModule(),
})

let failed = false
for (const file of FILES) {
  if (!existsSync(file)) {
    console.log(`ℹ️  ${file} no existe: nada que comprobar.`)
    continue
  }
  const bytes = readFileSync(file).byteLength
  const report = checkModel(await io.read(file), bytes)
  console.log(`📦 ${file}: ${(bytes / 1024).toFixed(0)} KB · ${report.triangles} triángulos`)
  for (const violation of report.violations) console.error(`❌ ${violation}`)
  failed ||= report.violations.length > 0
}
process.exit(failed ? 1 : 0)
