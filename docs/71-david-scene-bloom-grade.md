# 71 · Escenas del David: luces con brillo y corrección de color

Primer paso de la mejora visual de las escenas de Integraciones (ver `docs/70`).
Plan completo:

1. Bloom y gradación de color (este paso).
2. Reflejos: entorno sacado del cielo de cada escena y suelo espejo en el synthwave.
3. Luz volumétrica.
4. Texturas PBR procedurales (triplanar: los GLB no tienen UV).

## Post-procesado (`postFx.ts`)

Lo hacen los pases de `three/examples` (sin dependencias nuevas):

1. `RenderPass`: render HDR en half float con MSAA ×4, porque el composer no
   hereda el antialias del lienzo.
2. `UnrealBloomPass`: halo solo en lo que supera el umbral de luminancia
   (pantallas, neones, sol).
3. `GradeShader` (`gradeShader.ts`), en espacio lineal: exposición, lift/gain
   (tinte de sombras y de luces), saturación, contraste logarítmico alrededor
   del gris medio y viñeta.
4. `OutputPass`: tone mapping del renderer (ninguno, como antes) y paso a sRGB.

Las dos escenas comparten la misma cadena: se cambian la escena y la cámara
del `RenderPass`, y el aspecto de cada una se aplica en cada fotograma.

## Aspecto por escena (`look.config.ts`)

| | Bloom (fuerza · radio · umbral) | Gradación |
| --- | --- | --- |
| Oficina | 0,45 · 0,5 · 1,0 | contraste 1,08, saturación 1,1, luces algo cálidas, viñeta 0,28 |
| Synthwave | 0,6 · 0,45 · 1,05 | contraste 1,14, saturación 1,18, negros hacia el morado, viñeta 0,38 |

Con el bloom, el cromo se quemaba al reflejar los focos del RoomEnvironment.
Por eso los metales bajan su `envMapIntensity` a 0,35 (provisional: en el
paso 2 el entorno será el propio cielo de cada escena).

## Rendimiento

- Solo con GPU con margen (`effects.ts`): escritorio desde tier 2 y móvil solo
  tier 3. Por debajo se dibuja directo, como en `docs/70`.
- La cadena sigue el tamaño y el DPR del lienzo (`usePostFx.ts`), también
  cuando AdaptiveQuality baja la resolución.
- Se mantiene `frameloop="demand"`: solo se dibuja al hacer scroll.
