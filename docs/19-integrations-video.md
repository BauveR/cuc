# 19 · Vídeo de Integraciones a pantalla completa (scrub)

> Rama `feat/scene-experience`.

## Qué hace

La sección de Integraciones abre con un **vídeo a pantalla completa** que
avanza con el scroll: la escena queda **fija** (sticky, 100svh) durante una
pista de **350svh** y el vídeo recorre sus 4,78 s. Después, las herramientas.

## Original (`media-src/integraciones.mov`)

> Se entregó en `public/images/`: todo lo de `public/` se publica, así que se
> movió a `media-src/` (ignorado por git).

| Dato | Valor | Decisión |
| ---- | ----- | -------- |
| Formato | H.264 1920×1080, 60 fps | 30 fps: 75 fotogramas bastan para el scrub y pesan la mitad |
| Duración | 2,5 s (150 fotogramas) | Completa |
| Peso | 8,8 MB | 0,9–2,3 MB por versión |
| Metadatos | Fecha de creación (sin GPS) | Eliminados |
| Contenido | Oscuro (monitor retro, rejilla neón) | Contenedor `bg-inverse`: sin destellos claros al cargar |

## Codificación (`scripts/encode-integrations-video.sh`)

**Todos los fotogramas clave** (`-g 1`): el scrub salta a cualquier punto sin
decodificar desde un keyframe anterior → avance fluido en ambos sentidos.
En el hero (6,7 s) no era viable por peso; con 2,5 s sí:

| Prueba (30 fps) | Peso |
| --------------- | ---- |
| 1920, todo keyframes, CRF 26 | 2,3 MB ← HD |
| 1280, todo keyframes, CRF 28 | 1,0 MB ← estándar |
| 1920, keyframe cada 6, CRF 23 | 1,5 MB (seek más lento) |
| 1920 a 60 fps, todo keyframes | 3,2 MB (descartado) |

Calidad revisada a 100 % en los degradados oscuros: sin bandas visibles.

| Versión | Tamaño | Cuándo |
| ------- | ------ | ------ |
| `landscape-hd` | 1920×1080 | ventana ≥ 1280 px o ≥ 1024 px Retina |
| `landscape` | 1280×720 | resto en horizontal |
| `portrait` | 606×1080 (9:16, centro) | ventana en vertical |

Cada versión trae su fotograma inicial en AVIF/WebP. Presupuestos de peso
comprobados por test.

## Componente (`features/scrubVideo/ScrubVideoStage.tsx`)

- Fotograma estático desde el primer paint (lazy).
- El `<video>` se monta **tras el load y al estar a una pantalla del
  viewport** (`useNearViewport`): si nunca se llega, no se descarga.
- `useVideoScrub` (el del hero, generalizado): acepta una ref como disparador
  y un tramo propio (`top top` → `bottom bottom`: mientras la escena está fija).
- iOS: play + pause al cargar metadatos (sin eso Safari no sirve fotogramas).
- Reduced-motion o ahorro de datos: solo fotograma y la pista mide una
  pantalla (sin scroll extra).
- Decorativo: `aria-hidden`, sin controles ni audio.

`Section` gana `lead`: pieza a sangre al inicio, que anula los márgenes de la
sección.

## v2 · Cambio de vídeo (`media-src/integraciones-v2.mov`)

Sustituye al primero (monitor retro oscuro, que se conserva en
`media-src/integraciones.mov`, ignorado). También llegó en `public/images/`
(`davidcuc .mov`) y se movió a `media-src/`.

| Dato | Valor | Decisión |
| ---- | ----- | -------- |
| Formato | H.264 1920×1080, 60 fps, 2,27 s (136 fotogramas), 9,1 MB | Misma receta: 30 fps, todo keyframes |
| Metadatos | Fecha, **autor y título del proyecto** | Eliminados (comprobado con ffprobe) |
| Contenido | Busto con gafas VR, palmeras, tonos pastel rosa/turquesa | Contenedor `bg-surface` (claro) en vez de `bg-inverse` |
| Encuadre vertical | Busto centrado | Recorte 9:16 al centro (revisado en inicio, mitad y final) |

| Versión | Peso |
| ------- | ---- |
| `landscape-hd` | 2,5 MB |
| `landscape` | 1,2 MB |
| `portrait` | 0,8 MB |

## Encadenado con Servicios (sin retraso inicial)

Antes, al soltarse la escena de Servicios (último punto, 07) el vídeo tardaba
en moverse: (1) margen inferior de Servicios y (2) el scrub empezaba en
`top top`, así que el vídeo subía una pantalla entera congelado en el primer
fotograma. Ahora:

- Scrub de **`top bottom` → `bottom bottom`**: se mueve desde que asoma.
- Servicios sin margen inferior cuando tiene escena (`motion-safe:lg:pb-0`):
  el vídeo entra justo al soltarse el último paso.
- Precarga a **3 pantallas** (`PRELOAD_MARGIN`): listo antes de asomar.

## Más fluido: 60 fps

Con el encadenado, los 2,27 s se reparten en ~3,5 pantallas de scroll. A 30 fps
(68 fotogramas) salía uno cada ~57 px y se notaban saltos. Ahora se usan los
**136 fotogramas del original (60 fps)**: uno cada ~29 px.

| Versión | 30 fps | 60 fps (CRF 28) |
| ------- | ------ | --------------- |
| `landscape-hd` | 2,5 MB | 3,4 MB |
| `landscape` | 1,2 MB | 1,9 MB |
| `portrait` | 0,8 MB | 1,1 MB |

`useVideoScrub` acepta `fps`: el umbral de seek es medio fotograma (1/120 s a
60 fps); antes era fijo (1/60 s) y a 60 fps se habría saltado fotogramas.

## v3 · Vídeo más largo (`media-src/integraciones-v3.m4v`)

Llegó como `public/images/Integraciones cuc.m4v` (movido a `media-src/`).
Contiene el busto (v2) y una transición a una escena nocturna synthwave
(sol, monitor, esfera, paneles holográficos).

| Dato | Valor | Decisión |
| ---- | ----- | -------- |
| Resolución | 1920×1080 (igual que v2, **no más**) | — |
| Duración | 4,78 s, 287 fotogramas a 60 fps | Completo |
| Bitrate | 14,7 Mbps (v2: 32 Mbps): más comprimido | Se recomprime igual |
| Extras | Portada mjpeg, autor y título | Solo se toma el vídeo, sin metadatos |

60 fps duplicaría el peso (HD 7,8 MB). Se vuelve a **30 fps** (143
fotogramas) y la pista crece de 250svh a **350svh**: con la pantalla de
entrada, ~4,5 pantallas → un fotograma cada ~31 px (fluidez como v2 a 60 fps).

| Versión | Peso |
| ------- | ---- |
| `landscape-hd` | 4,8 MB |
| `landscape` | 2,5 MB |
| `portrait` | 1,8 MB |

Vertical: el recorte central conserva sol, busto y monitor; paneles y esfera
de los lados quedan fuera.

## Tarjetas de cristal sobre el vídeo

El contenido de Integraciones (titular, entradilla y las 4 categorías con sus
herramientas) pasa de ir **debajo** del vídeo a ir **encima**, en tarjetas de
cristal que aparecen con el scroll mientras la escena está fija.

Referencia del efecto: operaconcabeza.com (`.glass`: degradado blanco
translúcido, `blur(18–22px) saturate(140–160%)`, borde de 1 px translúcido,
brillo interior arriba y sombra amplia). Versión propia **clara** (papel
80 → 65 % + tinta): se lee sobre los tonos pastel y sobre la escena nocturna.
Peor caso (fotograma negro) ≥ 4,5:1, comprobado en `tokens.test.ts`.

| Pantalla | Disposición | Animación (`useGlassSequence`) |
| -------- | ----------- | ------------------------------ |
| ≥ 1024 px | Columnas laterales `3fr 4fr 3fr` (centro libre para el vídeo): titular arriba a la izquierda, categorías alternando derecha/izquierda | Se **acumulan** en orden |
| < 1024 px | Mismo hueco, abajo | Se **relevan** una a una |
| Reduced-motion | Fotograma estático, todo visible y en flujo (sin fijar) | Ninguna |

- Tramo: de `top center` (la escena a media pantalla) a `bottom bottom`
  (se suelta), sobre la pista `[data-scrub-track]` del vídeo.
- Solo opacity/transform: el contenido sigue en el árbol accesible (h2, h3 y
  listas nombradas). El medio sigue siendo `aria-hidden`.
- `ScrubVideoStage` acepta `children` (encima del medio). Con ahorro de datos
  se mantiene la pista y la secuencia sobre el fotograma (sin vídeo).
- `Section` cambia `lead` por `bleed` (sin márgenes ni contenedor): la sección
  es ya solo la escena.
