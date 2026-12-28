# 73 · Escenas del David: luz volumétrica

Paso 3 de la mejora visual (ver `docs/71` y `docs/72`).

## Oficina

- **Conos de luz bajo los flexos** (`lightCones.ts`):
  - Se colocan solos a partir del GLB: un cono por cada malla con material
    `Bombilla`, con el vértice en la bombilla y la base sobre la `Mesa_clara`
    del mismo flexo (0,78 m).
  - El shader es aditivo y no escribe profundidad. El haz es más denso junto
    a la bombilla y en el eje, y los bordes vistos de canto se desvanecen,
    como polvo iluminado.
  - Color `#ffe6c2`, opacidad 0,7.
  - La mezcla es personalizada: suma la luz al color sin tocar el alfa del
    lienzo. Con `AdditiveBlending` el alfa se acumulaba y dejaba un
    rectángulo transparente por el que se veía el póster.
- **Bruma** (`Fog` `#dcc3d3`, de 18 a 75 m): las dunas y las palmeras del
  fondo se funden con el horizonte, lo que da profundidad atmosférica.

## Synthwave: rayos de sol (`godRays.ts`)

- Es un pase de post-procesado de dispersión radial, colocado antes del bloom:
  cada píxel acumula 40 muestras de la luz brillante que hay entre él y el sol.
  Lo que tapa el sol corta los rayos.
- Cada píxel se desplaza al azar. Sin ese desplazamiento, las muestras
  dibujaban copias escalonadas del sol (un «sol doble»).
- El centro de los rayos está en la parte amarilla del disco (y = 5,1) y el
  umbral en 1,2, así que solo emite el núcleo amarillo. Con el centro en las
  franjas salían rayas horizontales a los lados del sol.
- Solo emite lo que está a menos de 0,22 (en UV de pantalla) del sol, para que
  los neones y el busto no echen rayos.
- La intensidad baja si el sol sale del encuadre y es 0 si queda detrás de la
  cámara.
- Solo funciona con post-procesado activo (GPU con margen, `effects.ts`). Los
  conos y la bruma de la oficina funcionan siempre.

Ajustes: `volumetric.config.ts` (conos y bruma) y `godRays` en `look.config.ts`.

## Otros arreglos

- `sceneEnvironment.ts` restaura el viewport y la tijera del renderer tras
  hornear los entornos.
- `modelPrep.ts`: preparación y liberación del modelo, separadas de
  `mountScene.ts` (límite de 100 líneas).
