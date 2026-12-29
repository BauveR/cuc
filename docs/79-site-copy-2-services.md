# 79 · Textos definitivos (2/5): sección Servicios

Nueva sección con los cinco servicios contratables, justo después de la
portada y antes de «Por qué CUC Hearts».

## Estructura

- **Servicios** (`#servicios`, `content.services`, `ServicesSection`): titular
  «Software a tu medida, sin fricción», entrada y una fila por servicio
  (índice, categoría, afirmación y descripción). Titular fijo a la izquierda al
  hacer scroll en ≥ lg; lista a la derecha.
- **Por qué CUC Hearts** (`#por-que`, `content.why`, `WhySection`): la escena
  de antes (foto en parallax, argumentos que se relevan, aterrizaje del
  personaje 3D). Antes se llamaba `services`; ahora solo cambia de nombre, de
  ancla y de titular («Nuestro método» / «Por qué CUC Hearts»).

El menú «Servicios» y el botón «Ver servicios» de la portada llevan a la
sección nueva.

| id | Categoría | Página futura |
| --- | --- | --- |
| `web` | Web y desarrollo | `/desarrollo-web` |
| `seo` | SEO | `/seo-local` |
| `automation` | Automatización | `/automatizacion` |
| `ai` | IA aplicada | `/agentes-ia` |
| `data` | Datos y reportes | `/datos-y-reportes` |

## JSON-LD

`hasOfferCatalog` lista ahora los cinco servicios reales (nombre +
afirmación y descripción) en vez de un único servicio genérico. Los argumentos
de «Por qué» siguen fuera: no son ofertas.

## Nota

«Nuestro método» (antetítulo de «Por qué») no está en el documento: hacía
falta uno y sale de su entrada («Un método claro…»). Cambiable en `es/why.ts`.
