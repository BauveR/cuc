# 17 · Servicios como argumentos de valor (editorial minimal)

> Commit: `feat(services): editorial value highlights relayed around a sticky parallax photo`

## Qué cambia

- Las 6 tarjetas de servicios (Soporte IT, Ciberseguridad…) se **sustituyen**
  por 7 argumentos de valor: Velocidad, A tu medida, Flexibilidad, Control,
  Talento, Cercanía, Escalabilidad. Decisión del responsable del proyecto.
- **Escena fija con relevo** (escritorio ≥ 1024 px, sin reduced-motion): la
  foto en parallax queda **fija en el centro** (40 % del ancho, rejilla
  `3fr · 4fr · 3fr`, alto limitado a la ventana) y a sus lados se relevan,
  con el scroll, 8 pasos: titular + entradilla y luego los 7 argumentos,
  alternando izquierda/derecha. Sustituye a la lista a gran escala y a los
  textos laterales fijos (iteraciones previas de este mismo paso).
- Móvil, tablet o reduced-motion: sin escena; titular, foto y lista apilados.
- Titular de la sección (propuesta, editable en `content/es/services.ts`):
  "Software a tu medida, sin fricción".

## Contenido

`Highlight { id, title, claim, detail? }`: palabra clave + afirmación concreta
+ matiz opcional. Las cifras van en la afirmación (2 semanas, 100 %, 0 horas,
1 agente): es lo que se recuerda. Test: los 7 ids, sin duplicados.

## Lenguaje visual (referencia: Nude Project y webs minimal)

Contraste extremo de escalas, mucho aire y pocos recursos:

- **Palabra clave enorme** en mayúsculas: `clamp(2rem, 3.4vw, 6rem)`,
  interlínea 0.85, tracking −0.05em. Ligada al ancho de ventana para que la
  más larga ("ESCALABILIDAD") quepa en la columna lateral (3fr) sin cortes.
- **Afirmación pequeña** debajo: frase en peso medio + matiz atenuado.
- **Índice 01–07** en tamaño de etiqueta, cifras tabulares.
- Lado izquierdo alineado a la derecha y viceversa: todo converge a la foto.

## Animación

**Relevo** (`useStepRelay`, `gsap.matchMedia` con
`(min-width: 1024px) and (prefers-reduced-motion: no-preference)`):

```
pista de 700svh, escena sticky bajo el header; scrub de "top bottom" a "bottom bottom"
paso 0 entra mientras la escena llega
repetir: se mantiene (0.6) → sale alejándose del centro (0.3)
         → el siguiente entra hacia el centro (empieza a mitad de la salida)
el último paso se queda hasta que la escena se suelta
```

32 px de desplazamiento + opacidad (sin `visibility`: todo sigue accesible).
`position: sticky` en vez de pin de ScrollTrigger: sin spacers y compatible
con Lenis.

**Parallax durante la escena**: `useParallax` usa como recorrido el
contenedor `[data-parallax-track]` si existe → las capas siguen moviéndose
mientras la foto está quieta en pantalla.

## Accesibilidad y semántica

- `<ol>` (el orden numera; en la escena es `display: contents` para que cada
  `<li>` ocupe su celda); índice `aria-hidden`.
- Cada palabra clave es un `h3` bajo el `h2` de la sección.

## SEO

El JSON-LD listaba cada servicio como `Offer`. Con argumentos de valor sería
falso ("Velocidad" no es un servicio): ahora declara **un único `Service`**
con el titular y la entradilla de la sección.

## Limpieza

`ServiceId`/`ServiceItem` → `HighlightId`/`Highlight`. `SplitBlock` vuelve a
aceptar solo `image` (la variante `media` era solo para Servicios).
