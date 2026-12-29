# 85 · Cierre: Confianza + Empecemos en una sección

Confianza y la llamada a la acción final se unen en `ClosingSection`
(sustituye a `TrustSection` y `CtaSection`), con ancla `#contacto`.

- Izquierda (5/12 en ≥ lg): la lámina violeta (`plate`), a la altura de la
  pantalla y fija si el contenido de la derecha es más alto, con «Nuestra
  propuesta de valor» encima en **blanco** sobre un degradado oscuro arriba.
- Derecha (7/12): los cuatro compromisos (2 × 2) y debajo, tras una línea,
  «Empecemos»: titular, entradilla y botón (variante primaria; antes era un
  bloque oscuro).
- Móvil/tablet: imagen con titular arriba y el resto apilado.
- Textos sin cambios.

## Imagen

`media-src/pdia-a9296d3d-…png` (1157 × 1500) → `public/images/plate-{640,1157}.{avif,webp}`
(sin ampliar: el catálogo admite `widths` por imagen; `ResponsiveImage` usa
el mayor ancho ≤ 1280 como src de respaldo).

## Token

`--color-white: #ffffff` en `tokens.css`: el tema anula los colores de
Tailwind (`--color-*: initial`), así que `text-white` no existía.
