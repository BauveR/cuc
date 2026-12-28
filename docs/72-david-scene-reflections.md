# 72 · Escenas del David: reflejos

Paso 2 de la mejora visual (ver `docs/71`).

## Entorno del propio mundo (`sceneEnvironment.ts`)

El RoomEnvironment genérico (un estudio con focos) se sustituye por la propia
escena horneada con PMREM desde dentro: cielo, sol, neones, palmeras y paneles.
El resultado se usa como `scene.environment`, que da reflejos a todos los
materiales y un relleno de luz del color del cielo.

- **Oficina:** un horneado (el cielo no cambia) desde `[0, 2.2, 4]`, con
  intensidad 0,45. Las sombras quedan más suaves y teñidas del pastel del
  cielo, y aparece un brillo leve en mesas, sillas y aluminio.
- **Synthwave:** cuatro horneados, uno por cada tramo del cielo (de naranja a
  noche). La escena usa el más cercano a su progreso, así que el cromo refleja
  el cielo del momento. Intensidad 0,55.

El horneado se hace una vez al montar, con los shaders compilados a la vez.
No tiene coste por fotograma.

## Suelo espejo en el synthwave (`mirrorFloor.ts`)

- Se oculta el plano `Suelo` del GLB (`hidden` en `david.config.ts`) y lo
  sustituye un `Reflector` de three con shader propio.
- El shader suma al color del suelo (#1c1442) el reflejo desenfocado (9
  muestras) y atenuado: fuerza 0,25 y desenfoque 0,004. Es un suelo pulido,
  no un espejo perfecto.
- Refleja los paneles rosa, el sol, el CRT, la rejilla y las palmeras, como el
  vídeo de referencia.
- Coste: un render extra de la escena a 1024×1024 sin MSAA, solo en el
  synthwave.

## Ajustes de luz para que el cromo no se queme con el bloom

- Rugosidad del `Cromo` de 0,08 a 0,2 (`DAVID.materials`).
- Luz rosa de los paneles de 12 a 4 (`DAVID.synthPanelLight`): estaba a 2 m
  del busto.
- Se elimina `metalReflections.ts` (lo sustituye el entorno horneado).

Todo se ajusta en `reflections.config.ts` y `david.config.ts`.
