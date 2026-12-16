# 45 · Corazones: textura de gelatina

**Rama:** `feat/process-section`

Los corazones se veían como caramelo opaco. Ahora son gelatina.

- **Más translúcidos:**
  - grosor del shader 0.32 (antes 0.5), así que la luz los atraviesa;
  - centro más transparente (`center` 0.5) y translucidez de las luces mayor (`sss` 0.6).
- **Temblor propio:** cada corazón tiene sus uniforms de tiempo y temblor; las luces y el sol se comparten con la lombriz.
  - Tiemblan al caer y al chocar (`impact`), y se calman despacio (`decay` 1.3/s).
  - `HeartBody.jiggle` deja pedir temblor desde fuera, lo que usará el cursor al tocarlos o arrastrarlos.
- `heartGeometry(gltf, thick)` pasa a `heartGeometry.ts`, junto a `smoothHeart`.

Los parámetros están en `HEARTS.thick` y `HEARTS.wobble` (`hearts.config.ts`), y los colores en `tint`.

Verificado en el navegador: corazones de gelatina translúcida, a través de los que se ve la luz.
