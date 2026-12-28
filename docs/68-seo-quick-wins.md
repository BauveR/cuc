# 68 · SEO, paso 1: marca, metadatos y titular

Primer paso del plan SEO (borrador de textos: `docs/67-seo-copy-draft.md`). Todo sobre la
página actual, sin tocar todavía la arquitectura de rutas.

## Decisiones

- Marca: **CUC Hearts** (como el dominio).
- Titular: opción A, con palabras clave.
- Precios públicos con IVA, redondeados al alza; la sección de presupuestos se ajusta en el
  paso siguiente.
- España y México con URLs propias (paso de rutas).
- Diagnóstico y demo gratis en 48–72 h. Casos: hueco reservado hasta tener casos reales.

## Cambios

- `meta.title`: `CUC Hearts · IA, SEO y software para pymes en Barcelona` (55 caracteres).
- `meta.description`: agentes de IA, SEO local, datos e integraciones; IVA y diagnóstico en
  48–72 h (≤ 155 caracteres). Antes describía servicios que no vendemos (soporte IT, cloud…).
- `brand.name` y `tagline`: adiós a `[NOMBRE]`. Se ve en el título, en Open Graph y en el JSON-LD.
- Hero (H1): «Agentes de IA y SEO para que tu pyme venda más y trabaje menos.». El botón
  principal pasa a «Pide tu diagnóstico gratis».
- Proceso, paso 1: diagnóstico y demo en 48–72 h.
- JSON-LD: `areaServed` con Barcelona y Ciudad de México.

## Ya existía (comprobado en producción)

`robots.txt` (permite indexar y enlaza el sitemap), `sitemap.xml`, canonical, Open Graph,
Twitter Card y JSON-LD `LocalBusiness`, generados por `config/seo-plugin.ts`.

## Pendiente

- **Email de contacto**: sigue `hola@example.com`, también en producción.
- Servicios reales en lugar de los 7 valores (paso 1b) y, con ellos, `Service` en el JSON-LD.
- Hueco de casos reales.

Tests: `content.test.ts` (longitudes de título y descripción, marca, sin `[NOMBRE]`) y
`seo.test.ts` (nombre y ciudades del JSON-LD).
