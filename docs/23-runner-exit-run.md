# 23 · Personaje: carrera hacia el fondo al bajar (paso 2)

> Commit: `feat(runner): run into the distance as the hero scrolls away`

## Qué hace

- Arriba del hero, como siempre: sigue al cursor y salta.
- Al empezar a bajar, **gira de espaldas y corre hacia el punto de fuga**.
  La perspectiva lo encoge y en el último tramo se desvanece.
- **Ligado al scroll:** bajar despacio = correr despacio; si te paras, se para.
  Al subir, la carrera se deshace y vuelve a ponerse de frente.
- Corre al fondo desde la **x donde lo dejaste** (en la salida el cursor ya
  no lo mueve ni lo hace saltar). Esa x es la que usará la caída en Servicios.

## Cómo

| Pieza | Qué hace |
| ----- | -------- |
| `RUNNER.exit` | `start` 0.03 · `end` 0.5 (fracciones de la altura del hero ya scrolleadas) · `depth` 14 |
| `stage.ts` → `scrollProgress`, `readHero` | Progreso 0…1 de la salida. El suelo se fija al empezarla (`pinAt`), así no se escapa por arriba mientras corre |
| `exitRun.ts` (`ExitRun`) | Progreso → z, giro de espaldas (por tiempo, no por scroll), fundido (0.75 → 1) y velocidad de carrera según la velocidad del scroll. Sin three: testeable |
| `lights.ts` (`RunnerLights`) | Sale del controlador. Las luces de color le siguen también en profundidad |
| `uFade` (shader) + sombra | Fundido global del cuerpo y de la sombra; a 0 el grupo se oculta |

`RunnerController` baja a 91 líneas (el límite es 100).

## Verificado

- Navegador: gira, corre hacia el punto de fuga encogiéndose y se desvanece antes
  de Servicios. Al subir vuelve al hero de frente. Sin errores de consola.
- `npm run check`: tests nuevos `exitRun.test.ts` y `stage.test.ts`.

## Siguiente (paso 3)

Caída en Servicios, debajo del título y sobre la foto, en la x guardada.
Brazos arriba por la gravedad, "splat" al aterrizar, y la capa por encima del
contenido mientras está ahí.
