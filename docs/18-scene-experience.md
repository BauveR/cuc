# 18 · Experiencia de escena (rama de prueba `feat/scene-experience`)

> Rama experimental: se decide al final si se fusiona para desplegar.

## Objetivo

Un sitio donde el scroll **no desplaza la página**: hace avanzar una escena de
líneas y los contenidos **aparecen y desaparecen en su sitio**.

Referencia analizada: arena.ai/ai-race-2026. Su fondo es un canvas WebGL fijo
hecho a mano con **three.js r187** (misma versión que este proyecto), con
Lenis y Nuxt; nada de Spline/Unicorn. Escena solo de líneas: suelo en
perspectiva hacia un punto de fuga, esferas en alambre y destellos de
velocidad; el scroll mueve la cámara hacia delante.

Versión propia: **tinta sobre papel** (tokens `ink` / `paper`) para mantener
la estética del sitio.

## Pasos

1. **Escena de líneas** (este commit) — fondo fijo de toda la página.
2. Scroll por apariciones: secciones fijas que se relevan sobre la escena.
3. Navegación, accesibilidad, versión sin movimiento, rendimiento → decidir merge.

## Paso 1 · Escena de líneas

`src/features/wireScene/`:

| Fichero | Qué hace |
| ------- | -------- |
| `wire.config.ts` | Colores, cámara, recorrido, niebla, esferas, destellos, opacidades |
| `geometry.ts` | Segmentos de la pista y de los destellos (puros, PRNG con semilla), `cameraZ(progress)` |
| `WireWorld.tsx` | `lineSegments` de tinta + niebla del color del papel; cámara amortiguada hacia `cameraZ` |
| `WireCanvas.tsx` | Canvas R3F (chunk diferido), `frameloop="demand"`, pausa con la pestaña oculta |
| `SceneBackdrop.tsx` | Fondo fijo de papel; monta la escena tras el `load` si hay WebGL y GPU útil |

- **Solo líneas**: sin luces, texturas ni modelos → muy ligero. Las esferas (antes cajas) son
  una esfera unitaria en alambre (`sphereSegments`: meridianos + paralelos) escalada.
- **Niebla del color del papel**: lo lejano se funde con el fondo → profundidad.
- **Cámara**: avanza de z = 12 a z = −260 con el progreso de scroll de la
  página (`useScrollProgress`), con amortiguación exponencial; pide frames
  solo mientras no ha llegado (en reposo, 0 frames).
- **Reduced-motion**: fotograma fijo (no escucha el scroll).
- Sin WebGL o GPU tier 0: solo papel (decorativo).
- El hero pasa a **tinta sobre papel** (ya no hay vídeo oscuro detrás):
  CTA `primary`/`secondary`, chip con fondo de papel translúcido.

En esta rama `App` monta `SceneBackdrop` en lugar de `HeroBackdrop` (vídeo +
modelo 3D). Sus ficheros siguen en el repo hasta decidir el merge.

### Escena visible en toda la página

Para que la escena se siga viendo al avanzar (sin esperar al paso 2):

| Elemento | Antes | Ahora |
| -------- | ----- | ----- |
| Sección `paper` | `bg-paper` | transparente |
| Sección `surface` (Integraciones, Sectores) y footer | `bg-surface` | `bg-surface/50` |
| Sección `inverse` (CTA) | opaca | opaca: las líneas de tinta no se verían (pausa visual) |
| Cabecera | `bg-paper` | `bg-paper/80` + `backdrop-blur-sm` |

Contraste: `tokens.test.ts` comprueba la cabecera con una línea de tinta
detrás y la superficie translúcida sobre papel.

### Fuera la fila de imágenes sobre Integraciones

Se elimina `MediaRow` (oficina + cableado) entre Servicios e Integraciones:
componente, sus 12 imágenes, alt, entradas del catálogo y créditos.
