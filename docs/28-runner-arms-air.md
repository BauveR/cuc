# 28 · Personaje: brazos al caer y al ser abducido

**Rama:** `feat/runner-jelly-glass`

## Problemas
1. **Brazos cruzados al volver al hero.** `ArmLift` calculaba la velocidad restando posiciones. Al pasar de Servicios al hero la altura salta de golpe, eso daba una velocidad enorme y los brazos se disparaban.
2. **Brazos asimétricos al caer.** El giro se sumaba a la animación de carrera, que queda congelada a media zancada (un brazo delante y otro detrás). Al girar sobre el eje del hueso, uno subía de lado y el otro iba hacia delante.
3. **Sentido invertido.** Con la pose de reposo del GLB (brazos colgando), el giro positivo cerraba el brazo hacia dentro y lo cruzaba con el cuerpo.
4. **Rebote al aterrizar.** El muelle tenía poca amortiguación y pasaba por debajo de la pose de reposo, por dentro del cuerpo.
5. **La abducción hacía lo mismo que la caída.** Se usaba |vy|, así que subir también levantaba los brazos.

## Solución (`arms.ts`)
- **Velocidad vertical con signo.** Al caer se usa la de la física (`motion.velY`) y al ser abducido la del vuelo (`journey` → `flyV`). Los cambios de sección ya no la disparan.
  - **Cayendo:** los brazos se abren hasta 1.5 rad, algo por encima de la horizontal, con un aleteo leve y desfasado entre los dos brazos.
  - **Subiendo (abducción, despegue del salto):** cuelgan pegados al cuerpo (−0.25 rad).
- **Mezcla de pose, no suma.** La pose objetivo es la de reposo del GLB con un giro de apertura simétrico. La pose animada se mezcla hacia ella (slerp) más cuanto más actúa el aire, y los antebrazos se enderezan. Con los brazos quietos no se toca la animación.
- **Sentido verificado con el GLB.** Un test usa el cuaternión real de `upper_arm.L` para comprobar que el brazo se abre hacia fuera.
- **Muelle más amortiguado** (`[60, 10]`) y topes `[-hang, max]`: al aterrizar los brazos bajan sin cruzarse.

Los parámetros están en `RUNNER.arms` (`gain`, `max`, `hangGain`, `hang`, `flutter`, `blend`, `axis`, `spring`).

## Verificación
- Tests: abren al caer con tope, cuelgan al subir, no se cruzan al aterrizar, salen simétricos desde media zancada, enderezan el antebrazo y abren hacia fuera con el reposo del GLB.
- En el navegador, a cámara lenta (performance.now ralentizado):
  - cae con los brazos abiertos y simétricos;
  - aterriza y los brazos bajan;
  - la abducción sube con los brazos colgando;
  - reaparece en el hero sin brazos cruzados.
