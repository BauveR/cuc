# 43 · Corazón ligero: de 936 kB a 56 kB

**Rama:** `feat/process-section`

`corazon.glb` pesaba 936 kB: 16k vértices, esqueleto, la pieza de brillo y una superficie muy rugosa que se suavizaba en el navegador cada vez que se cargaba.

## Ahora
- El original pasa a `media-src/hearts/corazon.glb` (en `.gitignore`, como el resto de originales).
- **`scripts/bake-heart.ts`** (`npm run models:heart`) genera `public/models/corazon.glb`:
  1. toma la malla del corazón, sin la pieza de brillo;
  2. la suaviza con `smoothHeart`, lo mismo que antes se hacía al cargar;
  3. la simplifica con `MeshoptSimplifier` al 20 % de triángulos (error ≤ 0.4 %);
  4. recalcula normales y guarda solo posición, normal e índices (16 bits);
  5. comprime con `EXT_meshopt_compression`, que el cargador del sitio ya decodifica.
- **Resultado:** 3 261 vértices y 6 518 triángulos (antes 32 590). **56 kB.**
- **`heartsView`** usa la malla tal cual: ya no suaviza al cargar, solo añade el grosor del shader. `smoothHeart` queda para el script, y sus tests siguen.
- **`models:check`** también vigila `corazon.glb` (presupuesto de tamaño y triángulos).

## Verificación
- `npm run models:heart` → 936 kB → 56 kB.
- `npm run models:check` → corazón dentro del presupuesto.
- En el navegador, los cuatro corazones cargan y se ven lisos, sin errores en la consola.
