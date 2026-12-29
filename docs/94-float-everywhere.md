# 94 · Personaje: flota también en el hero

## Qué cambia

- **En el hero ya no camina por el suelo.** Usa la misma flotación que en
  Nuestro método:
  - sigue al cursor en x e y con inercia;
  - gira sobre su eje;
  - brazos y piernas sueltos.
  - Va a **tamaño entero**.
- **Al bajar** pasa a Nuestro método **sin saltos**. Sigue flotando desde
  donde está y **encoge** a la mitad. Al subir vuelve al hero y recupera su
  tamaño.
- **No se sale de su sección.** En el hero se mueve solo por la parte del
  hero que se ve. Si el hero sube con el scroll, se va con él, como un
  contenido más.
- Fuera los saltos con clic y la sombra en el suelo. Un toque en móvil
  también lo mueve.
- Con reduced-motion se queda quieto en su reposo, sin seguir al cursor.

## Cómo

- `RunnerController.ts`:
  - una sola ruta: zona (hero o destino) → `floatTarget` → `SpaceFloat` →
    `RunnerBody.float`;
  - el tamaño se suaviza hacia 1 o `dropSize`;
  - al cambiar de zona, `SpaceFloat.shift` cambia el origen sin mover al
    personaje en pantalla.
- `stage.ts`: `ZoneRead` para las dos zonas, con reposo, bordes (`top`,
  `bottom`) y `active`. El hero tiene `x: null`: reposa en `RUNNER.startX`,
  con los pies en su línea de suelo.
- `floatTarget.ts`: el cursor dentro de pantalla y de la sección; si no, el
  reposo.
- `float.ts`: fuera la entrada, el posado y el `settle`; nuevo `shift`.
- `gestures.ts`: `ArmGestures` = brazos y piernas sueltos (`FloatLimbs`) +
  saludo encima.
- `usePointerInput.ts`: sin `jumps`. `pointerdown` también coloca el puntero.
- `RunnerCanvas.tsx` y `prepareRunner.ts`: sin sombras.
- `runner.config.ts`: fuera `speed`, `arrive`, `jump` y `springs`. `journey`
  queda en `dropSize` y `sizeRate`.
- **Borrados** (ya no se usan):
  - `motion.ts` (caminar y saltar);
  - `journey.ts`;
  - `shadow.ts`;
  - `arms.ts` (brazos al caer);
  - `think.ts` (pose pensativa);
  - sus tests y su configuración.

## Ajustes rápidos

| Quiero…                        | Toca                                  |
| ------------------------------ | ------------------------------------- |
| Tamaño en Nuestro método       | `RUNNER.journey.dropSize`             |
| Reposo en el hero (x)          | `RUNNER.startX`                       |
| Más rápido / más rebote        | `RUNNER.float.pull`, `drag`, `maxSpeed` |
| Brazos y piernas               | `GESTURES.float`                      |

## Comprobado

- Navegador:
  - en el hero flota grande y sigue al cursor;
  - al bajar se va con el hero y entra pequeño en Nuestro método siguiendo al
    cursor;
  - al subir vuelve al hero y recupera su tamaño;
  - sin errores en consola.
- `npm run check`: 518 tests en verde. Hay menos porque se borraron los de
  caminar, saltar, aterrizar, la pose pensativa y los brazos al caer.
