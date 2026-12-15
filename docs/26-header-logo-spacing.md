# 26 · Header: monograma separado del borde y logotipo más grande

> Commit: `style(header): give the monogram room and enlarge the wordmark`

| Elemento | Antes | Ahora |
| -------- | ----- | ----- |
| Monograma | Pegado al borde izquierdo (solo el gutter) | `ml-1.5` · `md:ml-3` |
| Espacio monograma → letras | `gap-1.5` · `md:gap-2.5` | `gap-3` · `md:gap-5` · `xl:gap-6` |
| Alto del logotipo (letras) | 12 / 14 / 16 px (base / ≥ 360 / md) | 12 / 14 / **20** / **24** px (base / ≥ 360 / md / xl) |

En móvil las letras no crecen: el logotipo es 17:1 y ya ocupa 9 de las 12
columnas. A 24 px mide unos 408 px de ancho y cabe en las columnas 1–6 desde
1280 px.

El monograma de la cortinilla vuela a su sitio midiendo `data-intro-target`,
así que sigue aterrizando bien con el nuevo margen.

Verificado en el navegador (escritorio). Tests del layout y de la intro en verde.
