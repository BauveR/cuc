# 80 · Textos definitivos (3/5): sección SEO

Nueva sección `#seo` justo después de Servicios (segunda en el menú). El
enlace «SEO» del menú ya lleva a algún sitio.

- Contenido: `src/content/es/seo.ts` (titular, entrada, 4 puntos y aviso).
- Componente: `src/sections/SeoSection.tsx`. Cabecera editorial (`Heading`),
  los 4 puntos como tarjetas con filete e índice (2 columnas en tablet, 4 en
  ≥ lg) y el aviso al pie, con el punto de acento.
- Tipos: `SeoContent` y `SeoPoint` en `src/content/service-types.ts`, junto a
  `Service` (salen de `section-types.ts`, que pasaba de 100 líneas).

El aviso («No prometemos el primer puesto…») se muestra siempre: es parte del
mensaje, no letra pequeña.
