# 74 · Superficies PBR procedurales en las escenas del David

Paso 4 de 4 de la mejora visual (tras bloom y color, reflejos y luz volumétrica).

## Qué cambia

Los GLB no traen UVs ni texturas, así que no se pueden pegar mapas PBR. Las
superficies se generan en el shader con ruido 3D evaluado sobre la posición de
mundo (textura sólida: sin costuras ni proyección triplanar) y alteran tres
canales del material estándar de three:

- **Color**: tinte suave (y vetas en el mármol).
- **Rugosidad**: variación alrededor del valor del GLB.
- **Relieve**: bump por derivadas de pantalla (Mikkelsen), sin tangentes. Se
  apaga a lo lejos según la frecuencia del ruido para que no parpadee.

| Material | Tipo | Aspecto |
| --- | --- | --- |
| Arena (dunas) | `grain` | Ondas de viento y grano fino |
| Piedra (busto y pedestal) | `marble` | Vetas finas en dos direcciones |
| Aluminio, Flexo, Tirador, Metal_oscuro, Metal_teclas | `brushed` | Metal cepillado |
| Mesa_clara, Mesa | `satin` | Micro-variación satinada |
| Cromo | `satin` | Huellas suaves que rompen los destellos |

Además, para los destellos del busto de cromo en el synthwave: rugosidad de
Cromo 0,2 → 0,3 y luz blanca de relleno 0,9 → 0,55.

## Archivos

- `surfaceShader.ts`: GLSL (ruido, tipos, bump) e `injectSurface`, que inserta el
  código tras los `#include` del shader estándar y falla si falta un anclaje.
- `surfaces.ts`: `applySurface` (onBeforeCompile + `customProgramCacheKey` por
  tipo; marca el material porque es de la caché de useLoader).
- `surfaces.config.ts`: tabla por nombre de material (escala, relieve,
  rugosidad, tinte, color de veta). Es donde se ajusta.
- `modelPrep.ts`: aplica la tabla al preparar el modelo.

## Notas

- Los cambios de `surfaces.config.ts` necesitan recargar la página: el material
  ya parcheado no se vuelve a parchear con HMR.
- Coste: unas pocas octavas de ruido por píxel, solo en esos materiales; se ve
  en todos los equipos.
