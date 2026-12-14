# 21 · Hero: personaje 3D corredor (gominola)

> Commit: `feat(hero): add the 3d jelly runner that follows the cursor`

## Qué hace

Un personaje 3D tipo videojuego, de gominola, corre por el hero:

- **Persigue el cursor** en horizontal (gira hacia donde corre y se para de frente).
- **Clic o toque** en una zona libre del hero → salto blandito: se encoge,
  sale estirado y se aplasta al caer ("splat"). Los clics en CTA y enlaces
  no lo hacen saltar.
- En reposo **respira**. La superficie tiembla al arrancar, frenar o aterrizar.
- **Aspecto gominola ("lisa")**: barniz húmedo y brillante, luz azul y verde
  pastel que atraviesa brazos y piernas, tronco y cabeza más densos
  (grosor calculado desde el esqueleto) y burbujas de aire dentro.

Va detrás del titular (`isolate` en la sección) y por encima de la escena
de líneas. Empieza a la derecha (x = 1.3), lejos del titular.

## Origen

Prototipo de Blender + three (HTML suelto con three 0.160 desde jsDelivr).
Los originales están en `media-src/runner/` (ignorado por git):

| Fichero | Uso |
| ------- | --- |
| `personaje_corredor.glb` | 1,05 MB, 36 678 triángulos, clip `Run`. Sin metadatos personales (solo `generator`) |
| `corredor_web.html` | Referencia del port; **no se sirve** (pedía three a un CDN: lo bloquea la CSP) |

Publicado: `public/models/runner.glb` → **148 KB** con Draco
(`npx @gltf-transform/cli@4.5.1 draco <origen> public/models/runner.glb`).
Se descartó Meshopt: su cuantización cambia la escala de `position` en el
shader y alteraría el tamaño de las burbujas. `npm run models:check` ahora
revisa también este GLB (presupuesto < 2 MB y < 100k triángulos).

## Piezas (`src/features/runner/`)

| Fichero | Qué hace |
| ------- | -------- |
| `runner.config.ts` | Velocidad, cámara, salto, muelles, luces y aspecto (`LOOK`) |
| `spring.ts` · `motion.ts` | Muelles amortiguados y física (persecución, salto, gelatina). Sin three: testeable |
| `jellyShader.ts` · `jellyMaterial.ts` | GLSL inyectado en `MeshPhysicalMaterial` (`onBeforeCompile`) |
| `thickness.ts` | Atributo `aThick` por vértice (distancia al hueso más cercano) |
| `prepareRunner.ts` | Clona el GLB (SkeletonUtils), dos capas de material y clip `Run` |
| `RunnerController.ts` | Por frame: puntero → x en el plano, física, pose, luces y uniforms |
| `RunnerRig.tsx` · `RunnerCanvas.tsx` | Componentes R3F; entorno de reflejos local (`roomEnvironment.ts`) |
| `usePointerInput.ts` | Puntero/clic en `window`, solo dentro del hero; pasivo |
| `HeroRunner.tsx` | Capa decorativa del hero: decide si se monta |
| `src/hooks/useInViewport.ts` | Pausa fuera de pantalla |

### Cambios respecto al prototipo

- three del proyecto (0.187), empaquetado en `vendor-three` y en chunk diferido.
  Nada desde CDN.
- Se quitó el código del azúcar y los destellos: con el estilo "lisa" su
  aporte era 0, y cada píxel se ahorra un Voronoi de 27 celdas.
- El `setTimeout` del salto pasa a ser una cuenta atrás dentro de la física,
  determinista y testeable.
- El puntero se mide respecto al hero, no a la ventana completa.
- Sombras PCF (three 0.187 ya no tiene `PCFSoftShadowMap`).

## Rendimiento y accesibilidad

| Caso | Comportamiento |
| ---- | -------------- |
| Antes del `load` | No se descarga three (no compite con el LCP) |
| Sin WebGL o GPU tier 0 | No aparece |
| GPU tier 1 / ≥ 2 | DPR 1 / `[1, 1.5]` móvil · `[1, 2]` escritorio + `AdaptiveQuality` |
| Hero fuera de pantalla o pestaña oculta | `frameloop="never"` (0 frames) |
| `prefers-reduced-motion` | Pose fija, un solo fotograma, sin escuchar el puntero |
| GLB roto o ausente | `ModelErrorBoundary` → no muestra nada |

Decorativo: `aria-hidden` y `pointer-events-none`. El texto y los CTA siguen
siendo seleccionables y clicables.

## Verificado

- Navegador, dev y `vite preview` con la CSP de producción: el personaje
  carga (Draco WASM desde nuestro origen), persigue el cursor y salta.
  Sin errores de consola ni peticiones externas.
- `npm run check`: 74 ficheros y 356 tests; cobertura de líneas 93,3 %.
- No verificado aún en móvil real.

## Ajuste: más transparente sobre el papel (`LOOK.glow`)

El shader del prototipo vuelve opaco todo píxel muy luminoso
(`smoothstep(0.9, 1.2, lum)`), para que los brillos no se vean lavados.
Sobre el fondo azul del prototipo solo afectaba a los brillos. Pero aquí el
cuerpo es casi blanco bajo luz pastel clara: casi todo él es "muy
luminoso", así que se veía opaco aunque `center` fuera 0.35.

`LOOK.glow` escala esa regla. Comprobado en el navegador:

| `glow` | Resultado |
| ------ | --------- |
| 1 (prototipo) | Cuerpo blanco casi opaco |
| 0 | Muy transparente, tipo fantasma: piernas y brazos pierden forma |
| **0.5** (elegido) | Se ven las líneas de la escena a través del cuerpo y la cara interior de la cabeza; mantiene la forma |

No era falta de algo que reflejar: los reflejos (RoomEnvironment) ya están.
Lo que faltaba era dejar ver lo que hay detrás.

## Ajuste: la carrera se veía rota con más transparencia

Al bajar `glow` quedaron a la vista dos artefactos que el cuerpo opaco tapaba,
y hacían parecer que el personaje "caminaba mal". La animación no cambió
(clip y esqueleto comprobados: los muslos oscilan ±0,7 rad):

| Problema | Causa | Solución |
| -------- | ----- | -------- |
| La extremidad de atrás aparece y desaparece encima de la de delante al cruzarse | Una sola malla transparente: los triángulos se pintan en orden fijo, no por profundidad | **Pre-paso de profundidad** (`createJellyDepthMaterial`, `renderOrder` 1.5): escribe solo profundidad, con el mismo temblor; la capa frontal pinta solo la superficie más cercana |
| Dobles contornos en piernas y cabeza | La capa interior (cara de atrás) se transparentaba demasiado | `LOOK.back` 0.35 → **0.12** |

Orden de dibujo: capa interior (1) → profundidad (1.5) → superficie (2).
El pre-paso usa `polygonOffset`, para que la superficie no pierda el test de
profundidad por redondeo.
