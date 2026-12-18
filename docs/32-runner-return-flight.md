# 32 · Personaje: vuelta al hero continua (sin desaparecer)

**Rama:** `feat/runner-jelly-glass`

## Problema
Al subir desde Servicios, el personaje salía volando por arriba y desaparecía. En el hero, el suelo seguía fijado en pantalla y la salida al fondo al 100 %, así que quedaba invisible en el horizonte. Al seguir subiendo reaparecía a lo lejos y volvía corriendo. Se leía como «sube, desaparece y vuelve a aparecer».

## Ahora
1. **Espera en Servicios mientras no se ve el hero.** Al subir, sigue de pie al final de la foto y se mueve con la página.
2. **Cuando el suelo del hero entra en pantalla** (a `returnAt` = 30 % desde arriba), vuela desde su sitio hasta ese suelo en `flyTime` = 1.1 s:
   - la trayectoria sigue en vivo los dos suelos, aunque sigas haciendo scroll;
   - el movimiento es suave al salir y al llegar (cúbico in-out);
   - los brazos cuelgan mientras sube;
   - crece de 0.5 a tamaño completo por el camino;
   - se posa con un pequeño salto (`plop`, con su aplastamiento).
3. **Se queda de pie en el hero como contenido:** usa el suelo del hero sin fijar (`home`) y sigue al cursor. No corre al fondo hasta que vuelves arriba del todo (exit = 0); desde ahí, al bajar, todo funciona como antes.
4. **Si vuelves a bajar en pleno vuelo,** cae en Servicios desde la altura en la que iba.

## Cambios
- **`journey.ts`**
  - entradas nuevas: `heroAbove` (altura del suelo del hero sobre el de la sección) y `heroInView`;
  - el paso devuelve `flyK` (0…1), `flyV` (para los brazos) y `runOut`, que es false justo después de volver;
  - se quitan `flyKick`, `flyAccel` y `flyY`.
- **`stage.ts`:** `StageRead.home` es el suelo del hero sin fijar.
- **`RunnerController.ts`**
  - durante el vuelo, y = suelo de la sección + (suelo del hero − suelo de la sección) × `flyK`;
  - en el hero usa `ground` (fijo) o `home` según `runOut`;
  - la salida al fondo solo se aplica con `runOut`.
- **Config:** `RUNNER.journey` pasa a `{ dropSize, sizeRate, flyTime, plop, returnAt }`.

## Verificación
- **Tests de `Journey`:**
  - espera hasta ver el hero;
  - el vuelo es monótono (sin saltos), sube con los brazos colgando y crece;
  - se posa con `plop`;
  - no corre al fondo hasta exit = 0;
  - si baja en pleno vuelo, cae desde donde iba;
  - con dt = 0 va directo al estado final.
- **Test del controlador:** durante el vuelo la y sube sin saltos y siempre visible; al llegar queda en primer plano (z = 0) a tamaño completo aunque exit siga a 1.
- **En el navegador:** sube desde la foto hasta el hero y se posa; arriba del todo queda normal; al bajar vuelve a correr al fondo.

## Pendiente menor
Con el suelo del hero muy alto en pantalla, justo tras volver, no se ve la sombra en el suelo: la cámara de sombras de la luz fija no llega tan arriba. Desaparece al volver arriba del todo.
