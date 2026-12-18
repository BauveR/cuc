# 24 · Personaje: cae en Servicios y vuelve volando al hero (paso 3)

> Commit: `feat(runner): drop the runner into services and fly it back to the hero`

## Qué hace

1. **Hero:** sigue al cursor. Al bajar corre al fondo (paso 2).
2. **Caída:** cuando Servicios llega a su sitio (su borde superior pasa el 15 %
   de la pantalla), el personaje aparece por arriba en la **misma x** donde lo
   dejaste. Cae con gravedad, **levanta los brazos** por la velocidad y
   aterriza con el "splat" del salto.
3. **En Servicios:** debajo del título y sobre la foto. Vuelve a seguir al cursor
   y a saltar con un clic. Mientras dura el relevo de pasos (la escena fija)
   se queda en su sitio.
4. **Al volver a subir:** sale volando hacia arriba (brazos arriba) y reaparece
   en el hero. Si estaba a mitad de la salida, vuelve corriendo desde el fondo.
   Si en pleno vuelo vuelves a bajar, cae desde donde estaba.

Fuera del hero la capa sube **por encima del contenido** (`z-30`, por debajo
del header `z-40`) para verse sobre la foto. Sigue siendo
`pointer-events-none`: no tapa clics ni selección.

## Piezas

| Pieza | Qué hace |
| ----- | -------- |
| `journey.ts` (`Journey`) | Fases `hero → drop → stop → fly → hero`. Sin three; con dt = 0 salta al estado final |
| `arms.ts` (`ArmLift`) | Brazos (`upper_armL/R`, eje z en espejo) según la velocidad vertical, con muelle. También al saltar |
| `motion.ts` → `drop(height)` | Reutiliza gravedad, estiramiento y "splat" del salto |
| `floor.ts` (`FloorProjector`) | Pantalla → plano del personaje (sale del controlador) |
| `stage.ts` → `readDrop` | Suelo de destino y si está activo |
| `useRunnerStage.ts` | Localiza hero, Servicios y su ancla, y lo lee en cada frame |
| `RunnerLayer` | `data-lifted` + `-z-10` ↔ `z-30` según la fase (aviso desde `RunnerRig` solo al cambiar) |
| `ServicesSection` | `data-runner-ground` en el contenedor de la foto (único cambio en la sección) |

Configuración (`runner.config.ts`):

| Ajuste | Valor | Qué controla |
| ------ | ----- | ------------ |
| `hero` | `{ id: 'inicio', ground: 0.654 }` | Suelo del hero |
| `drops[0]` | Servicios, ancla `[data-runner-ground]`, `ground` 0.62, `activeAt` 0.15 | Dónde aterriza (62 % de la foto ≈ bajo el título) y cuándo cae |
| `journey` | `flyKick` 2 · `flyAccel` 14 | Vuelo de vuelta |
| `arms` | `gain` 0.18 · `max` 1.2 rad · eje `z` · muelle `[60, 6]` | Cuánto suben los brazos |

`drops` es una lista: la estructura está preparada para más secciones, aunque
`Journey` por ahora usa la primera.

## Verificado

- Navegador: cae desde arriba con los brazos abiertos y aterriza en la x del hero.
  Sigue al cursor sobre la foto. Al subir vuela hacia arriba y desaparece; al
  bajar de nuevo, vuelve a caer. Sin errores de consola.
- `npm run check`: 80 ficheros y 385 tests (`journey`, `arms`, `readDrop` y el
  ciclo completo en `RunnerController.test.ts`).

## Pendiente (paso 4)

- Reduced-motion: ahora aparece directamente en su sitio (sin caída), pero hay
  que revisarlo a mano.
- Móvil (sin escena fija en Servicios, foto apilada) y ajuste fino del punto
  de aterrizaje si la x guardada cae fuera de la foto.

## Ajuste: aterriza donde termina la foto

`drops[0].ground` 0.62 → **1**: ahora queda de pie sobre el borde inferior de
la foto, no a media altura junto al título. Comprobado en vista estrecha
(< 1024 px, foto apilada): aterriza justo en el pie de la foto, dentro de la
pantalla. En escritorio la foto fija acaba cerca del pie de la pantalla, así
que el personaje queda abajo.
