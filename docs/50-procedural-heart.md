# 50 · Corazón redondeado generado y bowl a 1.5×

**Rama:** `feat/process-section`

## Corazón generado (`heartShape.ts`)
El corazón ya no sale de un GLB: se genera en código.

- **Forma:** contorno de corazón con los lóbulos y la punta redondeados (sin pico afilado), extruido con un bisel muy amplio. Queda como una almohadilla de gominola, sin aristas.
- **Malla:** unida por posición y con normales suaves.
- **Tamaño:** 0.45 × 0.39 × 0.18 a escala 1. Abultado de canto por sí mismo (`HEARTS.puff` vuelve a 1); el GLB era plano (0.11).
- **Peso:** 1 176 vértices y 2 348 triángulos, frente a 3 261 y 6 518 del GLB simplificado, y no se descarga nada.

Se retiran `public/models/corazon.glb`, `scripts/bake-heart.ts` (`models:heart`), `heartGeometry.ts` y su test, y la entrada en `models:check`. El original sigue en `media-src/hearts/`. `WormModel` ya no carga ningún modelo: todo el bowl es generado.

## Rendimiento
La geometría del corazón no era lo que pesaba: 6.5k triángulos son poco para la GPU. Lo caro es pintar píxeles: el lienzo del bowl iba a 2× en pantallas densas, con un shader de gelatina que hace refracción por píxel. Ahora va como mucho a 1.5× (`WormLayer`, `MAX_DPR`), casi la mitad de píxeles: el lienzo pasa de 1669×1408 a 1251×1056.

## Verificación
- Tests nuevos:
  - `heartShape`: del ancho del original, abultado de canto, centrado, menos de 1.6k vértices, con normales y grosor;
  - `WormLayer`: en escritorio, DPR 1–1.5.
  - 438 tests en verde.
- En el navegador:
  - corazones redondeados de gelatina translúcida;
  - ya no se pide ningún `.glb` salvo el del corredor;
  - sin errores en la consola.

## Pendiente (si sigue yendo justo en algún equipo)
En la página hay otros dos lienzos a pantalla completa y 2×: el corredor y la escena de líneas del fondo. Limitarlos también a 1.5× sería el siguiente paso.
