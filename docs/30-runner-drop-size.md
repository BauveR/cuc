# 30 · Personaje: al 50 % de tamaño en Servicios

**Rama:** `feat/runner-jelly-glass`

## Comportamiento
- **Hero:** tamaño completo.
- **Caída en Servicios:** se va encogiendo y aterriza a la mitad, junto al pie de la foto.
- **Abducción:** sigue a la mitad mientras sube. Al reaparecer en el hero recupera su tamaño en unos 0.6 s; normalmente ya está fuera de pantalla.
- **Reduced-motion (dt = 0):** el tamaño cambia al instante.

## Cómo
- `Journey` calcula `size` según la fase: 1 en el hero y `dropSize` fuera. Se acerca de forma exponencial a `sizeRate` por segundo; con 4/s, al aterrizar tras ~0.85 s de caída ya está en ≈ 0.52.
- `RunnerController` escala el `holder`, que pivota en los pies, así que se queda sobre su suelo. La sombra la proyecta el propio cuerpo, que ya está escalado.

Los parámetros son `RUNNER.journey.dropSize` (0.5) y `sizeRate` (4).

## Verificación
- Test de `Journey`: tamaño 1 en el hero, encoge al entrar en la caída, ≈ 0.5 al aterrizar, vuelve a 1 en el hero; con dt = 0 queda en `dropSize` directamente.
- En el navegador: cae encogiéndose, aterriza a la mitad bajo la foto y en el hero vuelve a su tamaño completo.
