# 38 · Lombriz: forma extraída del GLB, sin descargarlo

**Rama:** `feat/process-section`

Desde el tubo generado (doc 37), de `lombriz.glb` solo se usaban los 16 puntos del esqueleto: la forma de frente y las longitudes. Se extraen una vez y se guardan en `WORM_SHAPE` (`worm/worm.config.ts`), con el mismo cálculo que hacía `readSkeleton` sobre los nodos del GLB.

- La página ya no descarga 1 MB: en el navegador solo se pide `runner.glb`.
- El original pasa a `media-src/worm/lombriz.glb`, que está en `.gitignore`, siguiendo la norma del proyecto de que los originales no van en `public/`. En el repo consta como borrado de `public/models/lombriz.glb`.
- Se eliminan `wormRig.ts` y su test. `WormController` ya no recibe el GLTF y `WormModel` no carga nada.
- Test nuevo, `worm.config.test.ts`: un punto más que tramos, cada tramo mide lo que dice y todo está en el plano de la pantalla (de frente).

Si se cambia el modelo, hay que volver a extraer los puntos de `media-src/worm/lombriz.glb` (nodos `base → seg_00 … seg_13`, más la punta).
