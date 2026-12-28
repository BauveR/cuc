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
