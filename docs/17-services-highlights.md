# 17 · Servicios como argumentos de valor (editorial minimal)

> Commit: `feat(services): replace service cards with editorial value highlights`

## Qué cambia

- Las 6 tarjetas de servicios (Soporte IT, Ciberseguridad…) se **sustituyen**
  por 7 argumentos de valor: Velocidad, A tu medida, Flexibilidad, Control,
  Talento, Cercanía, Escalabilidad. Decisión del responsable del proyecto.
- La foto en parallax (doc 15) pasa de la columna derecha a ir **centrada,
  al 40 % del ancho** de la sección (60 % en móvil), entre titular y lista.
- Titular de la sección (propuesta, editable en `content/es/services.ts`):
  "Software a tu medida, sin fricción".

## Contenido

`Highlight { id, title, claim, detail? }`: palabra clave + afirmación concreta
+ matiz opcional. Las cifras van en la afirmación (2 semanas, 100 %, 0 horas,
1 agente): es lo que se recuerda. Test: los 7 ids, sin duplicados.

## Lenguaje visual (referencia: Nude Project y webs minimal)

Contraste extremo de escalas, mucho aire y pocos recursos:

- **Palabra clave enorme**: mayúsculas, `clamp(2rem, 0.8rem + 5vw, 7rem)`,
  interlínea 0.85, tracking −0.05em. Cabe sin cortes ("ESCALABILIDAD") desde
  375 px: 10 columnas en móvil/tablet, 7 en escritorio.
- **Afirmación pequeña** al pie de la fila (columna derecha en escritorio):
  frase en peso medio + matiz atenuado.
- **Índice 01–07** en tamaño de etiqueta, cifras tabulares.
- **Filetes de 1 px** en tinta entre filas.

## Animación (sobria, ligada a la entrada en viewport)

- Filete que se **dibuja** de izquierda a derecha (`useDrawRules`: scaleX,
  una vez, mismo ritmo que `RevealText`).
- Palabra clave que **sube por líneas** (`RevealText`).
- **Hover**: la palabra se desplaza 12 px (`ease-out-expo`) y el índice toma
  el color de acento.
- Con reduced-motion: nada se anima (filetes dibujados, hover sin desplazamiento).

## Accesibilidad y semántica

- `<ol>` (el orden numera); índice y filetes `aria-hidden`.
- Cada palabra clave es un `h3` bajo el `h2` de la sección.

## SEO

El JSON-LD listaba cada servicio como `Offer`. Con argumentos de valor sería
falso ("Velocidad" no es un servicio): ahora declara **un único `Service`**
con el titular y la entradilla de la sección.

## Limpieza

`ServiceId`/`ServiceItem` → `HighlightId`/`Highlight`. `SplitBlock` vuelve a
aceptar solo `image` (la variante `media` era solo para Servicios).
