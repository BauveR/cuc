# 42 · Bowl: una gominola por paso (lombriz + 4 corazones de colores)

**Rama:** `feat/process-section`

## Comportamiento
Cada paso de «Cómo trabajamos» que se lee suelta una gominola al bowl de cristal:

| Paso | Forma | Color |
|---|---|---|
| 01 | lombriz (tubo) | rosa |
| 02 | corazón | coral |
| 03 | corazón | ámbar |
| 04 | corazón | lila |
| 05 | corazón | turquesa |

- **Antes del paso 1,** la lombriz flota de frente sobre el bowl.
- **Los corazones** aparecen arriba (fundidos por la máscara) y caen girando. Rebotan con su boing, chocan entre ellos y con la lombriz, resbalan hacia el fondo y, al reposar, se colocan de cara, inclinados hacia atrás y cada uno con su giro.
- **Ritmo:** entre dos caídas pasan al menos 0.7 s, así que con un scroll rápido caen en cascada.
- **Saltos:** un paso cuenta como leído también si se pasa de largo (scroll rápido o salto con el menú), con `onLeave`.
- **Móvil** (sin columna fija, el bowl no se ve mientras se leen los pasos): caen todas en cascada cuando aparece el bowl.
- **Reduced-motion:** todas ya en reposo, con un fotograma.
- **Arrastrar y soltar** sigue siendo solo para la lombriz.

## Dónde
El bowl vuelve a la columna fija (≥ md), al fondo de ella, para verlo caer mientras se leen los pasos.
- La columna mide el alto de la pantalla con un tope de 46 rem. Tiene que ser más baja que la lista; si no, deja de ser fija.
- Mientras lees, el bowl queda abajo (~62 % de la pantalla); al acabar la sección, casi al final.
- En móvil va debajo del contador (17 rem).

## Piezas
- `worm/hearts.config.ts`: `HEARTS` (modelo, escala, radio de choque, aparición, intervalo, giro, reposo, boing y los 4 colores como `JellyLook`).
- `worm/heartBody.ts` (sin three): esfera Verlet que cae al bowl (`settle`), con velocidad máxima y los mismos límites lateral y de profundidad que la lombriz.
- `worm/bowlWorld.ts` (sin three): lombriz y corazones; suelta una forma por paso (`want`) con pausa mínima, resuelve los choques (esferas entre sí y con los puntos de la lombriz) y `settleAll()` para reduced-motion.
- `worm/heartsView.ts`: los corazones visibles (gominola de dos capas por color), con giro al caer, colocación de cara al reposar y boing.
- `worm/heartGeometry.ts`: la superficie de `corazon.glb` es muy rugosa (dientes de sierra con el shader). Al cargar:
  - se une por posición y se suaviza (Laplaciano, 40 pasadas; medido, el ángulo medio entre normales vecinas baja de 16.8° a ~3°; Taubin no lo reducía);
  - se devuelve a su tamaño y se recalculan las normales;
  - queda una malla simple, sin esqueleto (no se anima), y sin la pieza de brillo (el material ya brilla).
- `WormController`: usa `BowlWorld` y `HeartsView`; `drop(count, settled)`.
- `WormModel`: carga `corazon.glb` (Suspense).
- `WormCanvas` / `WormLayer`: prop `drops`.
- `useStepProgress`: devuelve `{ active, reached }`.
- `ProcessSection`: `drops` = pasos leídos + 1 (≥ md) o 5 (móvil).

Modelo: `public/images/corazon.glb` → `public/models/corazon.glb` (958 kB, carga diferida).

## Verificación
- Tests:
  - `BowlWorld`: nada cae antes del paso 1 y luego la lombriz; un corazón por paso con pausa (cascada); todos acaban dentro del bowl, sobre el cristal y sin solaparse;
  - `smoothHeart`: alisa, conserva el tamaño, deja una malla simple con normales y grosor, centrada.
  - 436 tests en verde.
- En el navegador:
  - la lombriz flota y cae en el paso 1;
  - los corazones caen uno por paso, en sus colores, lisos y brillantes;
  - al saltar al final caen todos;
  - el bowl, abajo en la columna fija.

## Pendiente
`corazon.glb` pesa 958 kB por sus 16k vértices. Se podría reducir a una fracción simplificando o comprimiendo la malla (meshopt), si hace falta.
