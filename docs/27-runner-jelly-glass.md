# 27 · Personaje: textura de gelatina de cristal

**Rama:** `feat/runner-jelly-glass` (sale de `feat/runner-journey`)

## Objetivo
Pasar del aspecto lechoso a una gelatina de cristal como la de la referencia: brillante, de color intenso, más oscura donde el cuerpo es más grueso, con reflejos nítidos y sin burbujas. El color elegido es **turquesa → azul**.

## Cómo se hace
El lienzo es una capa transparente encima del DOM. La refracción de verdad (`transmission`) no puede deformar la página que hay detrás, así que se imita en el shader (`jellyShader.ts`):

- **Refracción del entorno.** El shader refracta el `RoomEnvironment` (índice 1.33, como el agua) con dos muestras de distinto desenfoque. Así salen las bandas claras y oscuras típicas del cristal.
- **Absorción (Beer-Lambert simplificado).** Cuanto más largo es el recorrido dentro del cuerpo (atributo `aThick`, más corto en los bordes), más se pasa de `shallow` (turquesa) a `deep` (azul) y más se oscurece. El rango está comprimido para que la cabeza y el cuerpo vayan a juego.
- **Reflejos.** Barniz (`clearcoat`) con `roughness` 0.04 y `envMapIntensity` 1. Se quita el *sheen* blanco, que daba el aspecto lechoso.
- **Opacidad.** Más alta que antes (0.6 en las zonas finas, 0.92 en las gruesas) para que el color se lea sobre el papel claro. El fresnel aclara los bordes.
- **Sin burbujas.** Se elimina el Voronoi (3 capas × 27 celdas por píxel), lo que también ahorra GPU.

Los parámetros están en `LOOK` (`runner.config.ts`): `shallow`, `deep`, `ior`, `refraction`, `center`, `thickAlpha`…

## Verificación
- `tsc`, ESLint y los tests del runner pasan; el test del material comprueba que se inyecta la refracción.
- Comprobado en el navegador (hero) sin errores en la consola.
