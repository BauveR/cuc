# 22 · Personaje: capa fija de página (paso 1 del viaje entre secciones)

> Commit: `refactor(runner): move the runner to a fixed page layer tied to its section`

## Objetivo del viaje (pasos siguientes)

1. **Este paso**: el lienzo sale del hero a una capa fija de toda la página.
   En el hero se ve y se comporta igual que antes.
2. Al bajar, corre hacia el fondo (scroll ligado, reversible).
3. Cae en Servicios, debajo del título y sobre la foto, en la x donde se quedó.
   Brazos arriba por la gravedad y aterrizaje "splat". Allí vuelve a seguir al cursor.
4. Al subir al hero, sale volando hacia arriba y reaparece en el hero.

Estructura preparada para más secciones: `RUNNER.stops`.

## Qué cambia

| Antes | Ahora |
| ----- | ----- |
| `HeroRunner` dentro de `IntroSection` (`absolute`, lienzo = sección) | `RunnerLayer` en `App`, justo después de `SceneBackdrop` (`fixed`, lienzo = pantalla, `-z-10`: encima de las líneas, debajo del contenido) |
| Suelo fijo en y = 0 | Suelo atado a su sección: `stage.ts` → `groundNdc(sección, lienzo, ratio)`. En cada frame `RunnerController` lo proyecta al plano z = 0 y mueve todo el grupo |
| Sombra en el canvas (JSX) | Sombra dentro del grupo del controlador: sube y baja con el suelo |
| Luces del shader en coordenadas locales | `getWorldPosition`: correctas aunque el grupo se mueva |
| Puntero relativo al hero | Relativo al lienzo (`stage`) y solo dentro de la sección (`zone`) |
| Reduced-motion: un fotograma | Un fotograma por scroll, para que siga a su sección |

`IntroSection` vuelve a ser la de antes del personaje (sin `relative isolate`).

**Hero `ground` = 0.654.** Con la cámara del config, y = 0 del mundo cae en
NDC −0.308. Cuando el lienzo era la sección, eso quedaba al 65,4 % de su
altura. Un test comprueba que el ratio y la cámara coinciden.

## Verificado

- Navegador: arriba se ve igual que antes. Al hacer scroll el personaje sube con el hero
  y desaparece por arriba. Sin errores de consola.
- `npm run check`: 77 ficheros y 368 tests.

## Pendiente para el paso 3

La foto de Servicios es opaca y está en el contenido, encima de la capa
(`-z-10`). Para que aterrice **sobre** la foto, la capa tendrá que subir por
encima del contenido mientras esté en Servicios. Como es `pointer-events-none`,
no bloquea clics.
