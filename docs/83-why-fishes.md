# 83 · Peces en círculo en «Por qué CUC Hearts»

La foto del espejo en capas (parallax) del centro de la escena de «Por qué»
se sustituye por tres peces que nadan en círculo con el scroll.

## Recorte

`scripts/split-fishes.py` (Python puro + ffmpeg/avifenc/cwebp, sin numpy):
separa los peces de `media-src/fishes.png` (fondo ya transparente) por
regiones conectadas; las aletas sueltas van al pez más cercano y cada recorte
borra lo que pertenece a los vecinos (los recuadros se solapan). Salida:
`public/images/fish-{1,2,3}.{avif,webp}` (14–26 kB cada uno), a tamaño nativo.

## Animación (`src/features/fishes/`)

- `fishes.config.ts`: tamaño de cada recorte, hacia dónde mira su cabeza y si
  se refleja; `SWIM` con radio (0,28 del marco), tamaño, vueltas (1),
  ángulo inicial y coleteo (±5°, 9 ciclos por vuelta).
- `swim.ts`: pose pura de cada pez para un progreso 0–1 (posición en el
  círculo, giro para que la cabeza apunte a la tangente en sentido horario,
  reflejo). El primer pez se refleja para que los tres naden con el lomo hacia
  fuera.
- `useSwim.ts`: ScrollTrigger sobre `[data-fish-track]` (mientras la escena
  está fija en ≥ lg; en móvil, mientras la sección cruza la pantalla) y
  `gsap.set` de transform. Con reduced-motion, pose inicial fija.
- `FishCircle.tsx`: marco cuadrado, un nombre accesible (`media.fishes`), los
  peces con `alt=""`, lazy, AVIF → WebP.

## Quitado

`ParallaxImage`, `parallax.config.ts`, `scripts/split-parallax-layers.py` y
las 9 imágenes `public/images/parallax-*` (siguen en el historial de git).
`useParallax` se queda: lo usan las fotos de ciudades de Sectores.

Ilustración: François-Nicolas Martinet, 1780, dominio público (créditos en
docs/CREDITS.md).
