# 51 · Caída con peso: sale antes, cae más seca, se posa y no resbala

**Rama:** `feat/process-section`

## Análisis (simulado)
| | Toca el bowl | Deja de moverse |
|---|---|---|
| Antes: lombriz | 0.27 s | 0.58 s |
| Antes: corazón 1 | 0.90 s | 0.87 s |
| Antes: corazón 2 | 0.53 s | **1.88 s** |

- Más peso no las haría caer más rápido: en caída libre todo cae igual. El peso solo decide quién aparta a quién al chocar (ya ajustado en el doc 47).
- La sensación de ligereza venía de tres cosas:
  1. **la cola de caídas:** hasta 0.7 s de espera tras la anterior;
  2. **el deslizamiento lento** tras posarse;
  3. **un reptar sin fin:** en reposo, la lombriz llegaba a moverse ~40 px en 3 s.

## Cambios
- **Pausa entre caídas** de 0.7 a 0.3 s (`HEARTS.interval`): cada forma sale casi en cuanto se enciende su paso.
- **Gravedad** de 12 a 16 y **rebote** de 0.25 a 0.1 (`WORM.fall`): caída más seca, con peso.
- **Boing** del corazón al aterrizar algo más marcado (`squash.kick` 0.03, tope 0.13).
- **Agarre (rozamiento estático).** Por debajo de 0.35 u/s de velocidad lateral, lo que toca el bowl se apoya solo hacia arriba (`settle(…, vertical)`), sin el empujón por la normal.
  - Ese empujón, aplicado 120 veces por segundo a la pequeña penetración de la gravedad, era lo que hacía reptar a la lombriz y resbalar a los corazones. Al caer rápido, sí resbalan por la curva.
  - En los corazones: `HeartBody.ground()` (también tras los choques); en la lombriz: en el paso de integración y en el solver.
- **Descartado:** «quien está apoyado no cede» en los choques. El cambio brusco de reparto producía brincos de ~50 px a destiempo.

## Resultado (simulado, las 5 formas en cascada)
- Cada corazón se posa en ~0.4–0.5 s desde su paso.
- Todo queda completamente quieto a los 2 s: 0 px de deriva entre los segundos 3 y 6, frente a 40–67 px antes.

## Verificación
- 438 tests en verde.
- En el navegador: caída rápida y seca, cascada corta y reposo sin reptar.
