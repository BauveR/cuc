# 20 · Sectores: Barcelona y CDMX en parallax

> Rama `feat/sectors-cities`.

## Qué cambia

- Titular: **«Barcelona–CDMX, cada una con sus retos»**; entradilla en plural
  («…el tejido empresarial de **ambas ciudades**…»).
- La foto única (fachada modernista de Pexels, eliminada con sus créditos) se
  sustituye por **dos fotos propias** en pareja: Barcelona a la izquierda,
  Ciudad de México a la derecha y más baja (composición escalonada).
- Los sectores (tarjetas) siguen debajo.

## Originales

> Llegaron en `public/images/` (se publica todo): movidos a `media-src/`
> (ignorado por git) como `sectors-barcelona.jpeg` y `sectors-cdmx.jpg`.

| | Barcelona | CDMX |
| - | - | - |
| Original | 3024×4032, iPhone | 4032×3024, iPhone |
| Metadatos | **GPS**, modelo, fecha | **GPS**, modelo, fecha |
| Encuadre 4:5 | Se recorta el cielo: Sagrada Familia y mar | Ventana centrada: sol, Reforma y el Ángel |

`scripts/encode-city-images.sh`: decodifica a PNG sin metadatos y genera
AVIF (`-q 60`) y WebP (`-q 78`) a 640/1280/1920 px, todos 4:5 exactos.
Comprobado: sin EXIF/GPS en los ficheros publicados. 1920 px: 115–225 KB AVIF.

## Movimiento

| Capa | Cómo | Dónde |
| ---- | ---- | ----- |
| Marco | Entra desde su lado (Barcelona ←, CDMX →, 18 % de su ancho) y se funde, del asomo al 45 % del viewport | `useSideEntrance` (`[data-enter]`) |
| Foto | Se desplaza en vertical dentro del marco: Barcelona ±8 %, CDMX ±5 % → distinta velocidad = profundidad | `useParallax` (`[data-parallax-depth]`) |

- La foto va al 120 % (`scale-120`) para que el recorrido no deje ver el borde.
- El contenedor recorta en horizontal (`overflow-x-clip`): la entrada lateral
  no crea scroll horizontal.
- Solo opacity/transform, scrub (Lenis suaviza). Reduced-motion: todo quieto
  y visible.

## Layout

≥ 1024 px: las fotos van **pegadas a los costados** (Barcelona columnas 1–4,
CDMX 9–12) y en el hueco central (5–8) **flotan los 6 sectores**: numerados,
alternando izquierda/derecha (texto alineado a su lado) y entrando desde
abajo con el scroll (`data-enter="up"`, de asomar a `top 75%`: van saliendo
uno tras otro). El texto de la sección (antetítulo, titular, entradilla)
encabeza esa columna central. Las dos fotos van **a la misma altura**
(ya no hay escalonado) en todos los anchos y, en pantalla ancha, **empiezan
donde termina ese texto** (fila 2, alineadas con el primer sector).

| Ancho | Barcelona | Centro | Derecha |
| ----- | --------- | ------ | ------- |
| < 768 px | Texto arriba; fotos en 2 columnas | Sectores debajo (1–2 columnas) | CDMX, misma altura |
| ≥ 768 px | Texto arriba; 1–5 | Sectores en rejilla debajo | 8–12: CDMX, misma altura |
| ≥ 1024 px | 1–4 | 5–8: texto + sectores flotando | 9–12: CDMX, misma altura |

Nota: `lg:col-span-4` resetea `grid-column` → hay que repetir `lg:col-start-*`.

## Contenido

`sectors.cities` (pies de foto) y alts `city-barcelona` / `city-cdmx` en
`src/content/es/`. `SectorsSection` recibe `media` en vez de `image`.
