# 15 · Foto en capas con parallax (Servicios)

> Commit: `feat(parallax): split services photo into depth layers with scroll parallax`

## Qué hace

La imagen de **Servicios** (antes `workspace`, de Pexels) se sustituye por una
foto propia (espejo de tráfico naranja en una calle de Tokio) **separada en 3
capas** que se desplazan a distinta velocidad con el scroll → profundidad.

```
back  (calle, cielo, edificios) → más lenta que el scroll   depth −2
wall  (pared izquierda, alero)  → algo más rápida           depth  1
front (espejo + poste)          → la más rápida             depth  3
```

Solo scroll (sin ratón). En el centro del recorrido las capas coinciden y la
foto se ve tal cual.

## Análisis del original (`IMG_1353 copia.JPG` → `media-src/parallax-mirror.jpg`)

| Dato | Valor | Decisión |
| ---- | ----- | -------- |
| Tamaño | 4000×6000 (2:3, vertical), 12 MB | Capas a 640 / 1280 / 1920 px de ancho |
| Metadatos | EXIF de cámara (posible GPS) | Eliminados (`--ignore-exif`, `-metadata none`) |
| Ubicación | Estaba en `public/` | Movida a `media-src/` (ignorado): `public/` se publica entero |

## Cómo se separan las capas (`scripts/split-parallax-layers.py`)

Sin IA ni servicios externos: la foto no sale del equipo.

- **front**: contorno del espejo trazado a mano (polígono) y, en la franja del
  borde, decide el color (naranja saturado) → borde preciso. El poste, por sus
  dos bordes ajustados a recta (la sombra lo corta si se usa solo color).
- **wall**: por cada fila, primer píxel claro (cielo) a la derecha de la pared;
  bajo el alero, puntos fijos siguiendo el canalón.
- **back**: el resto. Lo tapado por front/wall se **reconstruye con push-pull**
  (pirámide de medias ponderadas): difuso y sin vetas. Se descartó Telea de
  OpenCV: arrastraba vetas naranjas a los huecos grandes.
- Se descartó separar el **cielo** por color: el blanco azulado se confunde con
  las fachadas blancas.

Requisitos: Python 3 con `numpy`, `opencv-python-headless`, `scipy`; `avifenc` y `cwebp`.

```bash
python3 scripts/split-parallax-layers.py   # lee media-src/parallax-mirror.jpg
```

Peso a 1920 px (AVIF): back 121 KB + wall 43 KB + front 31 KB ≈ **195 KB**.

## Componente

- `features/parallax/parallax.config.ts`: capas, profundidad y URLs.
- `features/parallax/useParallax.ts`: un `gsap.fromTo` por capa,
  `yPercent: +depth → −depth`, ScrollTrigger `top bottom → bottom top`,
  `scrub: true` (Lenis ya suaviza). Solo `transform` → GPU, sin layout.
- `features/parallax/ParallaxImage.tsx`: marco **4:5** con capas **2:3** al
  120 % de alto (−10 % arriba): el sobrante (8,3 % por lado) es el recorrido
  máximo, de ahí el test `|depth| ≤ 8`.
- `SplitBlock` acepta `image` (catálogo) **o** `media` (cualquier nodo).

## Accesibilidad y rendimiento

- Un único nombre accesible: el marco es `role="img"` con `aria-label`
  (`media.mirror`); las capas llevan `alt=""`.
- `prefers-reduced-motion`: no se crea ninguna animación (foto estática).
- Lazy + `decoding="async"`, `width/height` → CLS 0. AVIF → WebP con srcset.

## Límites conocidos

- Lo que destapa el desplazamiento es relleno difuso: por eso la separación es
  moderada (front–back ≈ 5 % del alto de la capa en los extremos).
- En pantallas muy anchas el marco 4:5 a media columna puede ser más alto que
  el viewport; si molesta, limitar con `max-h-[90svh]`.

## Tests

`ParallaxImage.test.tsx`: nombre accesible único y capas decorativas, orden y
profundidad, config del tween/ScrollTrigger, reduced-motion sin animación, axe,
y existencia de todos los anchos/formatos de cada capa.
