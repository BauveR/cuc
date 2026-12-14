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

El texto (antetítulo, titular y entradilla) va en la **columna derecha,
encima de CDMX**: el titular ocupa el hueco que deja el escalonado.

| Ancho | Barcelona | Derecha |
| ----- | --------- | ------- |
| < 768 px | Texto arriba a todo el ancho; fotos en 2 columnas | CDMX bajada un margen de sección |
| ≥ 768 px | columnas 1–5, filas 1–2 | 8–12: fila 1 texto, fila 2 CDMX |
| ≥ 1024 px | 2–5 | 8–11 (las fotos no superan ~una pantalla) |

Nota: `lg:col-span-4` resetea `grid-column` → hay que repetir `lg:col-start-*`.

## Contenido

`sectors.cities` (pies de foto) y alts `city-barcelona` / `city-cdmx` en
`src/content/es/`. `SectorsSection` recibe `media` en vez de `image`.
