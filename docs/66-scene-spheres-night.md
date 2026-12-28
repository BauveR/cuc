# 66 · Escena: esferas y noche en «Cómo trabajamos»

## Esferas en lugar de cajas

- Las cajas de la pista son ahora esferas en alambre. Hay 16 (`WIRE.spheres`:
  `[x, z, radio, altura]`), con radios de 0,5 a 4,5 y alturas de 0 (apoyadas) a 8 (flotando).
  Ninguna corta el eje por el que pasa la cámara.
- `sphereSegments()` crea una esfera unitaria con 12 meridianos y 7 paralelos de 40 pasos
  cada uno (`WIRE.sphere`). Se reutiliza en todas, escalada. Son solo líneas, así que pesa
  lo mismo que antes.

## Noche

Al llegar a «Cómo trabajamos» toda la escena pasa a azul oscuro con líneas blancas, y al
salir vuelve al papel.

- **Qué la activa**: `Section tone="night"`. `useNightZones` (montado en `SceneBackdrop`)
  crea un ScrollTrigger por cada zona, activo de `top 60%` a `bottom 40%`: la sección ya
  llena casi toda la pantalla y apenas asoman las vecinas.
- **Estado**: `sceneTheme.ts`, fuera de React como `scrollState`. Pone
  `<html data-scene="night">` y avisa al lienzo para que pida frames.
- **Fondo**: `night:bg-night` en `SceneBackdrop` (variante `night` en `index.css`),
  con un fundido de 0,7 s. Funciona también sin WebGL.
- **Texto de la sección**: dentro de la zona, `--color-ink` y `--color-ink-muted` pasan a
  `on-inverse` y `on-inverse-muted`. Están registradas con `@property` para que el cambio
  se funda, y lo que usa tinta (texto y raíl de pasos) se vuelve claro.
- **Líneas 3D**: `WireWorld` funde el color de las líneas (tinta → blanco) y de la niebla
  (papel → azul) con amortiguación. Solo pide frames mientras dura el fundido.
- **Token**: `--color-night: #0b1730`. Contraste AA verificado con `on-inverse` y
  `on-inverse-muted` en `tokens.test.ts`.
- **Reduced-motion**: el cambio es instantáneo (la regla global anula las transiciones).

Tests: `geometry.test.ts` (esfera unitaria y esferas en el recorrido), `sceneTheme.test.ts`,
`useNightZones.test.tsx` (varias zonas, salida y desmontaje) y `tokens.test.ts`.
