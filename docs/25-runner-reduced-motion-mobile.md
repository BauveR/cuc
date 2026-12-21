# 25 · Personaje: reduced-motion y móvil (paso 4)

> Commit: `fix(runner): keep the runner on screen on phones and still under reduced motion`

## Móvil: no se salía de la pantalla, pero empezaba fuera

Con la cámara del config, en un móvil en vertical (relación ≈ 0.46) el ancho
visible en el plano del personaje es de unas ±0.74 unidades, y `startX` es 1.3.
El personaje **empezaba fuera de la pantalla** (ya pasaba desde el paso 21,
sin verificar en móvil).

Ahora el objetivo en x se limita en cada frame al borde visible menos medio
cuerpo (`SIDE` 0.35). Se calcula con la cámara real (`FloorProjector`), así
que vale para cualquier tamaño. En móvil entra corriendo desde el borde. En
Servicios, la x guardada también queda dentro de la pantalla. En escritorio no
cambia nada (el borde queda mucho más allá de 1.3).

En Servicios (< 1024 px) la escena no se fija: título, foto y lista van
apilados. El personaje aterriza sobre la foto y se va con ella al hacer scroll.

## Reduced-motion

| Antes | Ahora |
| ----- | ----- |
| Al bajar se deslizaba hacia el fondo de frente (el giro va por tiempo y con dt = 0 no giraba) y el suelo se quedaba fijo | Sin carrera al fondo: pose normal y el suelo **sigue al hero** (`readHero(…, pin = false)`), así se va con la sección como cualquier contenido |
| — | En Servicios aparece directamente de pie en su sitio, sin caída (`Journey` con dt = 0). Al volver arriba, directamente en el hero |

Se pinta un fotograma por scroll (`frameloop="demand"`), sin animación continua.

## Otros

- Sombra a su propia clase (`shadow.ts`, `GroundShadow`): el controlador queda
  en 98 líneas.

## Verificado

- Tests: personaje dentro de la pantalla con relación 0.46; reduced-motion visible a
  mitad de salida y de pie en el destino; suelo del hero sin fijar.
  `npm run check` en verde.
- **No verificado a mano en móvil:** las cabeceras de seguridad del proyecto
  impiden cargar la web en un iframe, y la ventana del navegador de pruebas no
  se puede redimensionar. Pendiente con el modo responsive de DevTools o un
  móvil real.
