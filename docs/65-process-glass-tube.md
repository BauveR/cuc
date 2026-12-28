# 65 · Tubo de cristal en «Cómo trabajamos»

El monograma de la marca convertido en un tubo de cristal con un filamento de neón azul,
que gira sobre su eje vertical mientras se hace scroll por la sección.

## Origen

`media-src/tube/tubo_cristal_blender.py` (script de Blender del diseño; `media-src/` no se
versiona ni se publica). Antes estaba en `public/models/`, donde se habría servido en la web.

## Paso 1 · Geometría

`src/features/glassTube/tubeGeometry.ts` porta del script `eje()` y `geometria()`: el mismo
eje del SVG (48 × 98), las dos curvas de radio 8,5 y las puntas redondeadas.

- Coordenadas three.js: Y arriba, centrado en el origen, 2 unidades de alto.
- `buildTube(radius)`: el cristal usa 7 y el filamento de neón 1,1, sobre el mismo eje.
- Menos divisiones que en Blender (40 lados, 28 pasos por curva, 8 por punta): unos
  10.000 vértices en lugar de 22.000, suficiente a tamaño web.
- Ajustes en `tube.config.ts`.

Tests (`tubeGeometry.test.ts`): recorrido del eje, medidas, malla cerrada con normales
hacia fuera y tope de vértices.

## Paso 2 · Render y giro con el scroll

- **Dónde**: columna izquierda de «Cómo trabajamos», bajo el contador de pasos. Desde md
  esa columna va fija, así que el tubo gira mientras pasan los pasos. En móvil no se muestra.
- **Giro**: una vuelta completa sobre el eje vertical en el mismo tramo que los pasos
  (`top center` → `bottom center` de la lista). Empieza y acaba de frente, con la forma del
  monograma como en la cabecera. Con reduced-motion se queda quieto de frente.
- **Aspecto** (sobre papel claro el render oscuro de Blender no sirve):
  - Neón: filamento azul `#1499ff` sin tone mapping y un halo translúcido alrededor.
  - Cristal: shader propio (`glassMaterial.ts`) con borde por Fresnel (casi transparente en
    el centro, más opaco y claro en los bordes) y una franja vertical de brillo que hace de
    reflejo. Se pinta antes la cara trasera, más tenue, y después la delantera.
  - Tinte `#4fb8c4`, del `TINTE` del script algo más oscuro para que se lea sobre el papel.
- **Coste**: lienzo propio pequeño (≈ 150 × 300 px), `frameloop="demand"` (solo dibuja al
  cambiar el scroll de la lista y solo invalida su propio lienzo), chunk diferido de 2 KB
  gzip que reutiliza `vendor-three`, montaje tras el load y sin WebGL o con GPU tier 0 no
  aparece. Mismo patrón que `RunnerLayer`.

Archivos: `ProcessTube.tsx` (montaje y condiciones), `TubeCanvas.tsx` (lienzo y scroll),
`GlassTube.tsx` (mallas y materiales), `glassMaterial.ts`, `tube.config.ts`.
Tests: `ProcessTube.test.tsx` (decorativo, carga diferida, sin WebGL/GPU, reduced-motion).

## Ajuste · Centrado y luz del neón

- Más grande (`clamp(15rem, 48vh, 30rem)` de alto) y centrado en la columna.
- Filamento más luminoso: núcleo casi blanco `#e8f6ff` (sin depthTest, brilla a través
  del filamento azul `#2ea6ff`), como un neón real, que es más claro en el centro.
- La luz sale del objeto:
  - el cristal se tiñe por dentro con el azul del neón (`glass.inner`);
  - en el papel hay un charco de luz difuso (gradiente radial con blur detrás del lienzo)
    y un halo que sigue la silueta mientras gira (doble `drop-shadow` del lienzo).
  Todo es CSS sobre el lienzo, así que no añade pasadas de render ni postprocesado.
