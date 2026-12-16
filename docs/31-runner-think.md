# 31 · Personaje: pose pensativa en Servicios

**Rama:** `feat/runner-jelly-glass`

## Comportamiento
Cuando aterriza en Servicios y está quieto, adopta poco a poco (~0.4 s) una pose pensativa:
- la mano derecha en la barbilla, con el codo delante del pecho;
- el brazo izquierdo cruzado bajo el codo;
- la cabeza algo ladeada e inclinada.

Si mueves el cursor, deja la pose y corre hacia él; al pararse vuelve a pensar. Con reduced-motion la pose aparece directamente al llegar a Servicios.

## Cómo
- **`bonePose.ts`**
  - `aim(rest, dir, parent?)` calcula la orientación que apunta un hueso (su eje y) hacia una dirección del cuerpo (+x su izquierda, +y arriba, +z delante). Para el antebrazo usa la orientación ya calculada del brazo.
  - `PosedBone.blendTo` mezcla el hueso hacia esa orientación.
- **`think.ts`:** `Think` calcula las orientaciones una vez y las mezcla con un peso que entra y sale suave. Con dt = 0 cambia al instante.
- **`gestures.ts`:** el orden es saludo → pensativa → brazos al aire (que mandan si cae). `step(vy, dt, thinking)`.
- **`RunnerController`:** `thinking` = fase `stop` y la carrera casi parada (`timeScale < 0.1`).
- **`gestures.config.ts`:** `GESTURES` reúne `wave`, `think` y `arms`, que salen de `runner.config.ts` para no pasar de 100 líneas.

Las direcciones y ángulos están en `GESTURES.think` (`upperR`, `foreR`, `upperL`, `foreL`, `tilt`, `nod`, `rate`).

## Verificación
- Tests con el esqueleto de `runner.glb`:
  - la mano derecha queda a menos de 4 cm de la barbilla;
  - la mano izquierda cruza por delante hacia la derecha;
  - la cabeza se ladea;
  - la pose entra y sale suave, y con dt = 0 es instantánea.
- En el navegador:
  - al aterrizar piensa;
  - al mover el cursor corre;
  - al pararse vuelve a pensar.
