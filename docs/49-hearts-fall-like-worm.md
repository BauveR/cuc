# 49 · Los corazones caen como la lombriz

**Rama:** `feat/process-section`

## Análisis
La física es la misma: misma gravedad y amortiguación, y la simulación lo confirma. Un corazón soltado desde 1.1 llega al bowl en 0.4 s, igual que la lombriz. La sensación de «ligero» venía de dos cosas.

1. **Distinto comportamiento.** La lombriz espera flotando de frente justo encima del bowl y cae una distancia corta, recta. Los corazones aparecían en lo alto del lienzo, caían el doble de distancia y daban vueltas: se leía como algo que flota.
2. **Cámara lenta en equipos lentos.** El paso de tiempo por frame tenía un tope de 0.05 s, así que por debajo de 20 fps la física iba más lenta que el tiempo real. Con tres lienzos 3D a doble resolución, un equipo modesto puede bajar de ahí cuando hay corazones en pantalla. En el equipo de pruebas va a ~100 fps.

## Ahora
- **Igual que la lombriz:** el siguiente corazón espera flotando de frente justo encima del bowl, con el mismo balanceo (`WORM.start.bob`). En su paso cae recto, sin girar (`HEARTS.tumble` = 0), y al reposar se coloca. El primer corazón aparece cuando cae la lombriz, y así sucesivamente (`BowlWorld.drop` presenta el siguiente).
  - `HeartBody`: `present(at)` (flota, sin física ni choques) y `drop()` (cae desde donde flota).
  - `HEARTS.spawn`: centro a y = 0.75, justo encima del borde del bowl.
- **Sin cámara lenta:** el tope del paso de tiempo pasa a 0.1 s (`WormModel`, `MAX_DT`). La física va en subpasos de 1/120 s, así que sigue siendo estable.
- **Corazones más grandes:** escala 0.66 → 0.8 y radio de choque 0.13 → 0.16.

## Verificación
- Test nuevo: tras caer la lombriz, el primer corazón espera flotando y quieto; en su paso cae rápido y aparece el siguiente. 438 tests en verde.
- En el navegador: el siguiente corazón flota de frente sobre el bowl y cae en su paso; corazones más grandes.
