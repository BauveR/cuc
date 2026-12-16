# 33 · Cómo trabajamos: pasos dinámicos (título fijo + progreso)

**Rama:** `feat/process-section` (sale de `feat/runner-jelly-glass`)

## Diseño
Composición minimalista sobre la rejilla de 12 columnas.

**Izquierda (5 columnas, ≥ md):** antetítulo, título y entradilla fijos (sticky) bajo el monograma que cuelga del header. Debajo, el contador del paso activo «03 / 05»: los dígitos son una tira que se desplaza como un cuentakilómetros.

**Derecha (7 columnas):** los cinco pasos sobre un raíl vertical de 1 px.
- El raíl se rellena en tinta con el scroll (scrub).
- Cada paso:
  - entra la primera vez (sube 32 px y aparece);
  - se enciende al cruzar la línea de lectura, al 60 % de la pantalla: punto lleno en el raíl, y número y título en tinta;
  - inactivo, queda en tinta atenuada (`ink-muted`, AA). No se usa opacidad en el texto, para no bajar el contraste.

**Móvil:** sin sticky ni contador; los pasos se encienden igual.

**Reduced-motion:** no hay animaciones, todos los pasos se ven activos y el raíl está lleno.

## Accesibilidad
- Sigue siendo una `<ol>` con un `<li>` por paso.
- Números, contador, raíl y puntos son decorativos (`aria-hidden`).
- La entrada usa `opacity` y no `autoAlpha`: `visibility: hidden` sacaba los pasos del árbol accesible hasta que entraban en pantalla.

## Piezas
- `sections/process/useStepProgress.ts`: los ScrollTrigger de entrada, activación y raíl. Devuelve el índice activo, o null con reduced-motion.
- `sections/process/ProcessStep.tsx`: un paso, y `stepNumber`.
- `sections/process/StepCounter.tsx`: el contador. La tira se desplaza `100 / total` % por paso, porque el porcentaje es de su propia altura.
- `sections/ProcessSection.tsx`: la composición.

## Verificación
- Tests:
  - `<ol>` con 5 pasos;
  - números decorativos;
  - un solo paso activo;
  - con reduced-motion, todos activos;
  - axe sin violaciones;
  - 407 tests del proyecto en verde.
- En el navegador:
  - el título se queda fijo;
  - el contador avanza 01→05;
  - el paso activo se enciende y el raíl lo acompaña.
