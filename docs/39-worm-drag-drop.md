# 39 · Lombriz: arrastrar y soltar

**Rama:** `feat/process-section`

## Comportamiento
- **Al pasar el cursor por encima:** aparece la mano (`cursor: grab`).
- **Al pulsar:** la coges por ese punto (`grabbing`) y el resto del tubo cuelga como gelatina.
  - El punto cogido sigue al cursor con un retraso elástico (`drag.follow`), no salta con él.
  - Se mueve por un plano de frente, así que se puede levantar.
  - No pasa del suelo ni sale del lienzo por los lados ni hacia la cámara.
- **Al soltar:** cae con el impulso que llevaba, limitado a un lanzamiento suave (`drag.throw` = 3.5 u/s), y luego hace su «boing» y se desparrama.
- **Si se coge mientras flota de frente:** empieza a caer, porque ya la sueltas tú.
- **Cerca sin cogerla:** tiembla y se aparta, como antes.
- **Solo ratón o lápiz:** en táctil el dedo sigue haciendo scroll y solo la aparta al pasar.

## Detalles
- El lienzo sigue sin eventos (`pointer-events-none`): se escucha en `window`, así que el texto de encima sigue siendo seleccionable y clicable.
- `preventDefault` en `pointerdown` solo cuando el cursor está sobre la lombriz, para no seleccionar texto al arrastrarla.
- Arrastrando, se sigue al cursor aunque salga del lienzo.
- El cursor del documento lo pone `WormModel`, solo cuando cambia, y se quita al desmontar.

## Piezas
- `worm/useWormInput.ts`: cursor, botón pulsado (sobre la lombriz) y hover.
- `worm/wormPointer.ts`, que resuelve con un rayo desde la cámara:
  - el punto más cercano al rayo, que da el hover;
  - coger, arrastrar con un plano de frente, soltar y apartar.
  - `pin(k)` interpola el agarre en cada subpaso de la física, para que al soltar conserve el impulso.
- `worm/wormChain.ts`: `pin`, `clampSpeed` y `xLimit` (el borde visible, que calcula el controlador en cada frame). Se separan `wormPoint.ts` (Point, dist, keep) y `wormShape.ts` (liftShape) para no pasar de 100 líneas.
- `worm/worm.config.ts`: `drag` (`follow` y `throw`).

## Verificación
- Tests:
  - hover encima sí y lejos no;
  - la coge, la levanta y al soltarla cae;
  - un salto enorme no la lanza fuera;
  - límite lateral;
  - `useWormInput`: NDC, solo coge si está encima, el táctil no coge, `preventDefault` solo al cogerla y sigue fuera del lienzo arrastrando.
  - 428 tests en verde.
- En el navegador, con arrastre simulado:
  - mano y puño;
  - cuelga del punto cogido;
  - al soltar cae, se enrosca y reposa sin salir disparada.

La primera prueba la lanzaba fuera de la vista: un salto del cursor en un solo frame daba ~60 u/s. Por eso existen el seguimiento elástico y el límite al soltar.
