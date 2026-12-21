# 35 · Lombriz: forma de frente, caída hasta el final y gelatina más natural

**Rama:** `feat/process-section`

## Cambios de comportamiento
1. **Posición inicial de frente.** Antes de caer, la lombriz se muestra con la forma del modelo (el arco del GLB, en el plano de la pantalla), suspendida arriba y flotando suave (`start.bob`). Así se aprecia su forma. Se le da un poco de profundidad (`sway`) para que al caer no se pliegue en un plano.
2. **Cae casi al final de la sección.**
   - La capa ya no está dentro del título fijo: está anclada a la rejilla de la sección, en la columna izquierda, y acaba 3 rem por debajo de la lista.
   - La cámara pone el suelo a ~91 % del lienzo.
   - Cae cuando se ve un marcador a la altura del suelo (`bottom-[12%]`), no al asomar el lienzo. Así se ve primero flotando y después cae donde estás mirando.
   - El título fijo deja hueco debajo (`md:pb-40`) para que, al final, el contador no tape la lombriz.
3. **Gelatina más natural en reposo.**
   - El temblor de la superficie va a un tercio de la velocidad (`wobble.speed` = 0.32, es decir, `uTime` avanza más despacio solo para la lombriz).
   - Se apaga más despacio (`decay` 1.2/s).
   - La base en reposo es la mitad.
   - Nuevo «boing» del cuerpo al caer: un muelle de aplastar y estirar (~1 Hz, poco amortiguado, `squash`) que conserva el volumen y pivota en el suelo. Rebota unas veces y se calma en ~2 s.

## Piezas
- **`wormRig.ts`:** `rest`, los puntos de la pose del modelo (huesos y punta).
- **`wormChain.ts`:** `liftShape(rest)` sube la forma del modelo hasta `start.top` (sustituye a la S inicial).
- **`WormController.ts`:**
  - antes de caer flota;
  - tras caer, muelle de squash y temblor lento;
  - la proyección del cursor al suelo pasa a `wormParts.floorHit`.
- **`WormCanvas.tsx`:** marcador del suelo para disparar la caída.
- **`ProcessSection.tsx`:** nueva posición de la capa.
- **`worm.config.ts`:** `start` (top, bob, sway), `wobble.speed`, `squash` y la nueva cámara.

## Verificación
- Tests:
  - la forma inicial es la del modelo, con el punto más alto a `start.top` y poca profundidad;
  - el rig expone los puntos de reposo;
  - siguen pasando caída, reposo, longitudes y empujón.
- En el navegador:
  - de frente con su forma y flotando arriba;
  - al bajar, cae y reposa casi al final de la sección;
  - a cámara lenta se ve el boing lento y el temblor suave.
