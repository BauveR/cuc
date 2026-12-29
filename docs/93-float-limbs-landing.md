# 93 · Personaje: extremidades sueltas al flotar y aterrizaje suave

## Qué cambia

- **Flotando ya no parece que camina.** La carrera se para y brazos y piernas
  se mueven sueltos, como un astronauta:
  - brazos abiertos a la deriva;
  - codos y rodillas que se doblan despacio;
  - cada extremidad a su propio ritmo (no alternan como al andar).
  - Los brazos suben un poco al bajar y las piernas se quedan atrás al subir.
- **Aterrizaje sin saltito al volver al hero.** Antes caía con gravedad desde
  0.12 unidades. Ahora:
  - flota hasta quedar suspendido justo encima de su sitio (`hover`);
  - recoge brazos y piernas;
  - baja frenando, con un muelle crítico que no rebota, hasta tocar el suelo
    casi sin velocidad;
  - las rodillas absorben el contacto con un pequeño aplastamiento.

## Bug corregido

- En el paso 92 el mixer de la animación (`runner.update`) se ejecutaba
  **después** de los gestos procedurales y los borraba en cada fotograma:
  brazos al aire, cabeza y saludo. Ahora va antes, como al principio.

## Cómo

- `floatLimbs.ts` (nuevo), `FloatLimbs`:
  - poses de reposo × giros con senos de periodos distintos;
  - se mezclan sobre la animación con un peso que entra al flotar y sale al
    posarse.
- `gestures.config.ts` → `float`: amplitudes y ritmos de brazos y piernas.
- `gestures.ts`: `ArmGestures` recibe también los muslos y aplica
  `FloatLimbs` al final (manda sobre el resto). `step(..., drift)`.
- `prepareRunner.ts`: expone `legs` (thighL/thighR). Muslos y tibias entran en
  `restorable`, para que los giros no se queden pegados con la carrera parada.
- `float.ts`: al posarse (`settle`), primero `hover`, luego `descending` con
  `settlePull`/`settleDrag`; `arrived` al tocar el suelo.
- `motion.ts`: `land(x, vy)` sustituye a `drop`. Se posa en el suelo sin salir
  de él y aplasta un poco (`jump.land` + velocidad × `splat`).
- `runner.config.ts`:
  - fuera `journey.plop` y `float.swim` / `float.arms`;
  - nuevos `float.hover`, `settlePull`, `settleDrag` y `jump.land`.

## Ajustes rápidos

| Quiero…                              | Toca                                    |
| ------------------------------------ | --------------------------------------- |
| Brazos más / menos abiertos          | `GESTURES.float.arms.open`, `openSway`  |
| Piernas más sueltas                  | `GESTURES.float.legs.swing`, `bendSway` |
| Movimientos más lentos o rápidos     | `GESTURES.float.*.rate`                 |
| Bajada al aterrizar más rápida       | `RUNNER.float.settlePull` (y `settleDrag` ≈ 2·√pull) |
| Más o menos "amortiguado" al tocar   | `RUNNER.jump.land`                      |

## Comprobado

- Navegador:
  - flotando, brazos abiertos y piernas sueltas, sin zancada;
  - al volver arriba se queda sobre su sitio, recoge las piernas y baja sin
    rebote;
  - sin errores en consola.
- `npm run check`: 545 tests en verde.
