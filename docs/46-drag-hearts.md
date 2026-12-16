# 46 · Arrastrar también los corazones

**Rama:** `feat/process-section`

Ahora se puede coger cualquier gominola del bowl: la lombriz o un corazón ya caído.

- **Coger:** el cursor coge lo más cercano bajo él, con una holgura sobre el radio de cada forma. Aparecen la mano y el puño, y se lleva con el mismo agarre elástico por un plano de frente.
- **Mientras se arrastra:** el corazón tiembla (`HEARTS.wobble.touch`) y sigue chocando con lo demás.
- **Al soltar:** cae con su impulso, limitado a `WORM.drag.throw`, y vuelve a resbalar al fondo del bowl.
- **Al pasar cerca sin cogerlos:** los corazones también tiemblan y se apartan un poco.

## Piezas
- **`pointerTargets.ts`:** `nearestTarget(ray, world)` elige entre los puntos de la lombriz y los corazones caídos, y devuelve un `Held` (`at`, `pin` y `touch`). Al soltar con `pin(null)`, limita el impulso.
- **`wormPointer.ts`:** trabaja con `BowlWorld` en vez de solo la cadena, a través de `Held`. `poke` aparta y hace temblar también a los corazones.
- **`heartBody.ts`:**
  - `pin(at, throwSpeed)` para cogerlo o soltarlo (al soltar, limita la velocidad);
  - `push` para el empujón;
  - el punto cogido se fija en cada paso.

## Verificación
- Test nuevo (`pointerTargets.test.ts`): encima de un corazón aparece la mano; al cogerlo se levanta y tiembla; al soltarlo cae al bowl. Los tests de la lombriz pasan con `BowlWorld`.
- En el navegador, con arrastre simulado: el corazón turquesa se levanta temblando con su sombra y, al soltarlo, cae de nuevo dentro del bowl.
