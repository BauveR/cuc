# 70 · Integraciones: escena 3D en lugar del vídeo

El vídeo a pantalla completa de Integraciones se sustituye por las dos escenas
del David renderizadas en tiempo real (más nitidez y control sobre luces y
elementos). El comportamiento es el mismo que tenía el vídeo.

## Comportamiento (igual que el vídeo)

- Pista de 350svh con la escena fija (sticky, 100svh); las tarjetas de cristal
  van encima.
- Tramo de scroll: desde que la escena asoma por abajo (`top bottom`) hasta
  que se suelta (`bottom bottom`).
- Reparto del recorrido según las duraciones del vídeo: oficina 2,27 s (órbita
  de 40° alrededor del busto) y luego synthwave 2,52 s (la cámara retrocede y
  el cielo pasa de naranja a casi negro).
- El fotograma estático (AVIF/WebP) se ve desde el primer paint; el lienzo se
  monta tras el load y al acercarse (3 pantallas), y lo tapa con un fundido en
  cuanto dibuja.
- Se queda el fotograma con reduced-motion (y además sin pista larga), ahorro
  de datos, sin WebGL o con GPU de tier 0.

## Implementación (`src/features/davidScene/`)

- `sky.ts`, `rigs.ts`, `mountScene.ts`: port de `escenasDavid.ts` (cielo con
  shader, luces y cámara de cada escena). Cada GLB va en su propia `Scene`,
  porque las dos comparten origen.
- `timeline.ts`: progreso global → escena activa y progreso local; campo de
  visión que se abre en pantallas verticales para no cortar el busto.
- `DavidStage.tsx`: render manual (`useFrame` con prioridad 1) de la escena
  activa con su cámara. Los shaders de ambas se compilan al montar, para que
  no haya tirón en el corte.
- `metalReflections.ts`: RoomEnvironment local (sin HDR externo) solo para los
  metales. Sin entorno, el cromo del busto y la esfera salía negro.
- `DavidCanvas.tsx`: `frameloop="demand"` (dibuja solo al cambiar el scroll),
  `flat` (sin tone mapping), sombras y `AdaptiveQuality`. Es un chunk diferido.
- `ScrubSceneStage.tsx` sustituye a `ScrubVideoStage` (eliminado).

## Recursos

- `public/models/escena-1-oficina.glb` (505 KB) y `escena-2-synthwave.glb`
  (670 KB): Meshopt, unos 80k triángulos cada uno, sin texturas. Un test
  comprueba que cada uno pesa menos de 1 MB.
- Cabeza del David: SMK – Statens Museum for Kunst, KAS2232 (dominio
  público, SMK Open). Ver `docs/CREDITS.md`.
- Los mp4 de `public/video/integrations-*` ya no se cargan; sus fotogramas
  AVIF/WebP siguen siendo el póster.

## Ajustes fáciles

- Luces e intensidades: `rigs.ts`. El contraluz naranja del synthwave está en
  `DAVID.synthBacklight` (bajado de 1,2 a 0,35) y la rugosidad del suelo en
  `DAVID.floor` (de 0,32 a 0,55): así no queda una franja naranja en el suelo.
- Brillo de pantallas y sol: `DAVID.glow` en `david.config.ts`.
- Reparto del scroll entre escenas: `duration` en `DAVID_SCENES`.
- Elementos ocultos: `hidden` en `DAVID_SCENES` (nombres de nodo del GLB).
  En la oficina se oculta `VisorRV`: el David va sin visor de RV.
