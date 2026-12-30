# 99 · Planes y Cómo trabajamos vuelven a mostrar las líneas blancas

## Problema

En Planes y en Cómo trabajamos (las dos secciones `tone="night"`) no se veía
la escena de fondo: el azul era liso, sin las líneas blancas de antes.

## Causa

El doc 86 puso un fondo sólido `bg-night` a las secciones noche para empalmar
con la escena 3D de Servicios. Ese fondo tapa la escena fija de líneas que va
detrás.

## Qué cambia

- `Section` tone="night" vuelve a ser **transparente**. El azul y las líneas
  blancas los pone la escena de fondo, que pasa a noche con `useNightZones`.
- Para que el empalme con Servicios siga limpio, la noche empieza **una
  pantalla antes** de que asome la sección (`start: 'top 200%'`, antes
  `top bottom`).
  - El fundido del fondo (0,7 s) ocurre mientras la escena 3D de Servicios,
    opaca, fija y de unas 3,5 pantallas de alto, aún tapa toda la vista.
  - Así no aparece la franja gris lila del fundido al entrar en Planes.

## Comprobado

- Navegador:
  - Planes entra ya en azul con las líneas blancas;
  - Cómo trabajamos muestra las líneas, las esferas y el tubo sobre el azul;
  - Por qué CUC Hearts sigue en día;
  - sin errores en la consola.
- `npm run check` en verde.
