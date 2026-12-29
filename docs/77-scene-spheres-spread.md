# 77 · Esferas repartidas por todo el túnel

Antes había 7 esferas en los primeros 90 m (z −14 a −90) y la última en −248,
pero la cámara termina en −260 y ve ~140 m más (niebla): el final del recorrido
se quedaba vacío y el principio, saturado.

Ahora hay 20 esferas, una cada 19 m de z −14 a −375, con la misma mezcla de
tamaños (0,5–4,5) y alturas (0–8) alternando lados. Cuatro nuevas al final.

- `src/features/wireScene/wire.config.ts`: tabla `spheres`.
- `geometry.test.ts`: nuevo test; los huecos entre esferas no varían más de
  ×1,5 y llegan hasta lo que se ve al final del recorrido.
