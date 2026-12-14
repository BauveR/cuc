# 21 · Hero: personaje 3D corredor (gominola)

> Commit: `feat(hero): add the 3d jelly runner that follows the cursor`

## Qué hace

Un personaje 3D tipo videojuego, de gominola, corre por el hero:

- **Persigue el cursor** en horizontal (gira hacia donde corre y se para de frente).
- **Clic o toque** en una zona libre del hero → salto blandito: se encoge,
  sale estirado y se aplasta al caer ("splat"). Los clics en CTA y enlaces
  no lo hacen saltar.
- En reposo **respira**. La superficie tiembla al arrancar, frenar o aterrizar.
- **Aspecto gominola ("lisa")**: barniz húmedo y brillante, luz azul y turquesa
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

## Arreglo: no caminaba tras recargar

En desarrollo, `StrictMode` monta, desmonta y vuelve a montar `RunnerRig`.
El desmontaje llamaba a `dispose()`, que hacía `mixer.stopAllAction()`. El
remontaje reutiliza el mismo `RunnerController` (memoizado), así que el clip
`Run` quedaba parado: se deslizaba sin mover las piernas. Tras un hot-reload sí
funcionaba (se creaba un controlador nuevo), de ahí que pareciera aleatorio.

`dispose()` ya no para el clip (el mixer se libera con el controlador). Test:
`RunnerController.test.ts` simula el doble montaje.

## Ajuste: luces pastel azul y turquesa

Antes: luces azul (`#9fd0ff`) y verde (`#a8f0c0`) muy claras. Al cambiarles
el color **no se notaba nada**: el cuerpo estaba sobreexpuesto (relleno 1.1,
sol 1.3 y exposición 1.1) y el tone mapping ACES lleva lo muy iluminado a
blanco. Subir las luces de color lo hacía aún más blanco (probado a 60).

La clave es la exposición: bajar la luz neutra y dejar que dominen las de color.

| Ajuste (`RUNNER.lights`) | Antes | Ahora |
| ------------------------ | ----- | ----- |
| `blue` | `#9fd0ff` · 6 | `#4f86ff` · 18 |
| `turquoise` (antes `green`) | `#a8f0c0` · 5 | `#2fd9c8` · 16 |
| `ground` (relleno de abajo) | `#d4f5dc` | `#d2f6f2` |
| `ambient` (relleno cielo/suelo) | 1.1 (fijo en el canvas) | 0.4 |
| `sun` | 1.3 | 0.9 |
| `exposure` | 1.1 (fijo en el canvas) | 0.55 |

Las luces son saturadas a propósito: sobre el cuerpo blanco el resultado
se ve pastel. Resultado: turquesa en cuello y extremidades y azul en la cabeza.
El cuerpo sigue claro y se le nota más el volumen.

## Ajuste: el cuerpo como la cabeza (`LOOK.sss` 0.9 → 0.2)

La cabeza se veía de cristal y el cuerpo blanco lechoso. Motivo: la
translucidez (`sss`) se aplica según `aThick`. La cabeza queda lejos de su
hueso y cuenta como "gruesa": no recibe translucidez. Brazos, piernas y
tronco son "finos": se les sumaba luz crema y, además, la regla
`ja = max(ja, length(sss) * 0.5 …)` los volvía casi opacos.

Con `sss` 0.2 el cuerpo queda como la cabeza: cristal blanco-azulado,
burbujas visibles y las líneas de la escena a través. El tinte turquesa que
"atravesaba" las extremidades es ahora más sutil; el color de las luces se ve
sobre todo en los bordes y en el sombreado.
