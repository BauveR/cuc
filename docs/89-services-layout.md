# 89 · Servicios: titular a la izquierda, servicios a la derecha

Se mantienen las tarjetas de cristal sobre la escena 3D, pero con la
distribución que tenía la lista de Servicios antes de moverla:

- ≥ lg: titular (eyebrow, título, entradilla) en una tarjeta a la izquierda,
  centrada en vertical; los cinco servicios apilados a la derecha, con ancho
  máximo de 44rem y pegados a la derecha de su columna (el centro de la
  escena queda a la vista en pantallas anchas).
- Más margen al borde: `6vw` a cada lado (antes un gutter).
- Pantallas bajas (< 860 px de alto): menos aire arriba/abajo, entre tarjetas
  y dentro de ellas, para que los cinco quepan.
- Móvil/tablet: igual que antes (se relevan en el mismo hueco).

## Cristal más transparente

`GLASS` (compartido con Integraciones): papel 80→65 % pasa a 60→55 %, borde y
sombra más suaves, blur 20 → 16 px. 55 % es el mínimo que mantiene AA (4,9:1)
de la tinta sobre el peor caso, un fotograma negro (`tokens.test.ts`).
