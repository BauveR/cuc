# 98 · Personaje: postura neutra de gravedad cero e inercia en brazos y piernas

## Problema

Al flotar, las manos se veían raras:

- Los brazos iban rectos en cruz.
- **Los codos se doblaban al revés**, hacia atrás, en hiperextensión.
- Los muslos también iban hacia atrás, y las piernas parecían patear.
- La carrera estaba congelada en su primer fotograma, así que la columna y los
  pies conservaban la pose de zancada.

## Causa

En los huesos del GLB (personaje mirando a +z), un giro **positivo** en x
lleva la extremidad **hacia atrás**. Se verificó calculando la jerarquía del
GLB. La configuración anterior usaba ángulos positivos para el codo
(`bend`) y la cadera (`lift`).

## Qué cambia

- **Postura neutra de astronauta** (`floatLimbs.ts`):
  - brazos algo abiertos y hacia delante, con los codos doblados hacia delante;
  - caderas y rodillas flexionadas, pies estirados y relajados;
  - columna un poco curvada.
  - Encima, vaivenes lentos e independientes para cada extremidad.
- **Inercia**: la velocidad llega a las extremidades a través de un muelle poco
  amortiguado. Al arrancar se quedan atrás poco a poco y al parar siguen un
  poco (rebote suave).
  - Al bajar, los brazos suben.
  - Cuanto más rápido va, más atrás se quedan brazos y piernas.
- **Sin la zancada**: la acción de carrera tiene peso 0 y el mixer deja todo
  el esqueleto en el reposo del GLB. Columna y pies entran en `restorable`.
- Vale para las dos escenas (hero y sección siguiente). El saludo inicial
  sigue funcionando encima de la pose.

Toda la configuración está en `gestures.config.ts`, en `float`: `arms`,
`legs`, `spine` y `lag`.

## Comprobado

- `npm run check`: 537 tests en verde, con tests nuevos de dirección de los
  giros y de inercia.
- Navegador, en hero y en la sección de destino: brazos al frente con los
  codos hacia delante, rodillas flexionadas y sin errores en la consola.
