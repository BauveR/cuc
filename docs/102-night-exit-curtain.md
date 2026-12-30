# 102 · Fase 2: cortinilla al salir de la noche

Fase 2 del análisis de ritmo: transiciones entre secciones. El usuario eligió
**solo cortinillas**, sin apilar secciones, para que las líneas del fondo se
sigan viendo en todo el sitio.

## Antes

Al pasar de Proceso, la última sección noche, a Sectores, el fondo se fundía
del azul al papel en 700 ms, sin relación con el scroll.

## Ahora

- La capa de papel sube desde abajo pegada al borde inferior de Proceso, con
  el **borde difuminado**: un degradado azul → papel de un 30 % del alto de
  pantalla. Va ligada al scroll.
  - Empieza cuando ese borde toca el pie de la pantalla.
  - Termina cuando llega al 40 % del alto, que es donde acaba la noche
    (`useNightZones`).
- El degradado empieza justo en el borde de la sección, así que **nunca tapa
  el contenido de Proceso**.
- Al terminar, el fondo ya es papel y la capa no se distingue de él. Al
  volver hacia arriba baja y vuelve el azul.
- La capa va bajo el lienzo de líneas, que siguen viéndose.
- **Versiones descartadas:**
  - un círculo desde abajo: tapaba el texto de Proceso;
  - un arco que se aplanaba: no gustó.

## Detalles

- **Dónde está:** `useNightCurtain`, montado en `SceneBackdrop` sobre una capa
  `bg-paper` con `mask-image` (con prefijo `-webkit-` para Safari antiguo).
- **Borde nítido en el arranque de Sectores:** sale del fondo semitransparente
  propio de Sectores (`bg-surface/50`), que ya estaba antes.
- **Qué cuenta como salida:** solo la última sección de cada racha noche (una
  sección noche que no va seguida de otra). Hoy eso es solo Proceso; Planes →
  Proceso sigue siendo noche continua.
- **Reduced-motion:** no hay cortinilla; queda el cambio de color de siempre.
- **Entrada a la noche (Servicios → Planes):** se queda como estaba, porque
  ocurre tras la escena opaca de Servicios y no se ve.

## Comprobado

- Tests:
  - la máscara es transparente hasta el borde y opaca tras el degradado;
  - una sola cortinilla, la de Proceso, con su inicio y fin;
  - con reduced-motion no se crea.
- Navegador:
  - Proceso → Sectores muestra el degradado subiendo y Proceso se lee entero;
  - al volver hacia arriba baja;
  - sin errores en la consola.
- `npm run check`: 542 tests en verde.
