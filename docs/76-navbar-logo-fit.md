# 76 · Monograma ajustado a la barra en escritorio

En escritorio (≥ xl, 1280 px: cuando aparece la navegación completa) el
monograma deja de sobresalir por debajo del header: mide 36 px (`xl:h-9`) y va
centrado en los 53 px de la barra (8,5 px de aire arriba y abajo), junto al
logotipo de 24 px, también centrado.

En móvil y tablet sigue como antes: alineado arriba y sobresaliendo (56–96 px).

Archivo: `src/components/layout/Header.tsx` (el enlace pasa a `xl:h-full
xl:items-center` y el logotipo fija su altura con `xl:h-6`). La cortinilla de
entrada mide el destino del monograma en tiempo real, así que vuela al nuevo
tamaño sin cambios.
