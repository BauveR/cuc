# 92 · Personaje: flota en gravedad cero en Nuestro método

## Qué cambia

- **Fuera la carrera hacia el fondo** al hacer scroll en el hero. Ahora el
  personaje se va con el hero, como un contenido más, y sigue de frente.
- **Fuera la caída de pie** en la siguiente sección, donde seguía al cursor
  caminando. En **Nuestro método**:
  - entra flotando desde arriba;
  - sigue al cursor en x e y con inercia, como en el espacio: acelera
    despacio, se pasa un poco y vuelve, y nunca se queda quieto del todo;
  - **gira sobre su propio eje** sin parar (más deprisa al moverse) y se
    inclina según la dirección.
  - Sin cursor, o con la sección saliendo de pantalla, vuelve a su reposo, en
    el centro de los peces, y se va con la sección.
- **Vuelta al hero** al subir: flota hasta su sitio, se endereza de frente,
  crece y se posa con un saltito.

## Cómo

- `float.ts` (nuevo), `SpaceFloat`: muelle de poco rozamiento hacia el
  objetivo, tope de velocidad, deriva senoidal, giro continuo y alabeo y
  cabeceo con muelles. Con `settle` vuelve a la vuelta entera más cercana y
  queda derecho (para posarse). Sin three.
- `floatTarget.ts` (nuevo): objetivo en el plano del personaje. Puede ser el
  cursor (centro del cuerpo en él, sin salirse de la pantalla), el reposo de
  la sección o, en la vuelta, el suelo del hero. También da el punto de
  entrada.
- `body.ts` (nuevo), `RunnerBody`: holder → jelly → modelo. De pie pivota en
  los pies; flotando, en el centro del cuerpo (calculado con las cajas de las
  geometrías), así gira sobre sí mismo sin desplazarse.
- `journey.ts`: fases `hero` → `float` → `fly` (antes `hero`, `drop`, `stop`
  y `fly`, con la salida al fondo).
- `RunnerController.ts`: `walk` (hero) o `drift` (flotando). Flotando, la
  sombra se oculta: su plano infinito tapaba al personaje cuando quedaba al
  otro lado.
- `stage.ts`: sin `exit` ni suelo fijado. `DropRead` añade `x`, el centro del
  anchor.
- `runner.config.ts`: fuera `exit`. `journey` se simplifica. `drops[0].ground`
  pasa a 0.5 (centro del anchor) y hay un bloque nuevo `float` con los
  ajustes.
- Borrados: `exitRun.ts` y su test, y `GroundShadow.fade`.
- `fakeRunnerGltf.ts`: GLB y cámara falsos compartidos por los tests.

## Ajustes rápidos (`RUNNER.float`)

| Quiero…                         | Toca                  |
| ------------------------------- | --------------------- |
| Que siga al cursor más rápido   | `pull` (↑), `maxSpeed` |
| Más "espacio" (más rebote)      | `drag` (↓)            |
| Que gire más o menos            | `spin`, `spinGain`    |
| Más inclinación al moverse      | `tilt`                |
| Más balanceo en reposo          | `bob`                 |

## Pendiente / notas

- La pose pensativa (`Think`) ya no se activa, porque era la de "quieto de pie
  en la sección". El código sigue ahí por si se quiere usar flotando.

## Comprobado

- Navegador:
  - en el hero se va con el scroll, sin correr al fondo;
  - en Nuestro método entra desde arriba, sigue al cursor girando y se
    inclina;
  - al volver arriba, flota hasta el hero y se posa;
  - sin errores en consola.
- `npm run check`: 541 tests en verde.
