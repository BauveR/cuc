# 29 · Personaje: saludo con la mano derecha al cargar

**Rama:** `feat/runner-jelly-glass`

## Comportamiento
Cuando la cortinilla empieza a subir (`afterIntro`), o al aparecer si no hay cortinilla, el personaje espera 1.2 s y saluda con la mano derecha mirando a cámara:
- sube el brazo con el codo algo por encima del hombro;
- el antebrazo va y viene durante 1.6 s;
- baja el brazo y sigue caminando.

Con reduced-motion no saluda (pose fija).

## Piezas
- **`bonePose.ts`**
  - `PosedBone` guarda la pose de reposo del GLB (brazos colgando) y mezcla con slerp hacia reposo × giros. Es la base común de los gestos.
  - `restorable` resuelve un fallo encontrado al probarlo: con la carrera parada, `PropertyMixer.apply` de three solo reescribe un hueso si su valor animado cambia, así que el brazo se quedaba arriba al acabar el saludo. Ahora, antes de cada `mixer.update`, los huesos tocados (cabeza, brazos y antebrazos) vuelven a su valor animado del frame anterior. Esto también evita que se acumule el bamboleo de la cabeza.
- **`wave.ts`:** `Wave` tiene `start()` (programa el saludo tras `delay`) y `step(dt)` (con entrada y salida suaves).
- **`arms.ts`:** `ArmLift` (brazos al aire) ahora usa `PosedBone`.
- **`gestures.ts`:** `ArmGestures` aplica el saludo y luego los brazos al aire, que mandan sobre el saludo si cae a la vez. `greet()` lanza el saludo.
- **`prepareRunner.ts`:** `update(dt)` hace restore → `mixer.update` → save.
- **`RunnerRig.tsx`:** llama a `afterIntro(() => controller.arms.greet())`.

Los parámetros están en `RUNNER.wave` (`delay`, `raise`, `hold`, `lower`, `upper`, `bend`, `swing`, `rate`).

## Verificación
- Tests:
  - saludo: espera, sube el brazo, el antebrazo oscila, termina y con dt = 0 no avanza; `greet()` solo mueve el brazo derecho;
  - `restorable`: reproduce el hueso pegado con el mixer parado y comprueba que vuelve a la animación.
- En el navegador:
  - con cortinilla y sin ella, saluda tras la subida;
  - al terminar, el brazo vuelve a la pose normal (antes se quedaba arriba).
