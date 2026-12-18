# 37 · Lombriz: cuerpo tubular liso y pulido

**Rama:** `feat/process-section`

## Por qué
La malla de `lombriz.glb` tiene anillos de segmento y, al deformarla por huesos, abultaba las articulaciones: se leía como «lombriz». Se busca una forma tubular de superficie pulida.

## Cómo
- **`wormTube.ts`:** `WormTube` genera el cuerpo en cada frame siguiendo la cadena de gelatina.
  - Curva Catmull-Rom centrípeta por los 16 puntos, así que no hay picos entre tramos.
  - 120 anillos de 24 vértices (2.9k vértices) y radio constante (`WORM.radius`).
  - Puntas en semiesfera.
  - Normales analíticas (sin costuras), inclinadas en las puntas.
  - Triángulos en sentido antihorario vistos desde fuera. Con el orden contrario, la cara delantera miraba hacia dentro y solo se veía la capa interior, pálida.
- **`wormRig.ts`:** `readSkeleton` solo lee el esqueleto del GLB, que da la forma inicial de frente y las longitudes de la cadena. Ya no se mueven huesos ni se dibuja la malla del GLB.
- **`wormParts.ts`:** `wormMaterials` (gominola rosa en dos capas) y `tubeMeshes` (las dos mallas del tubo comparten geometría).
- **`WormController.ts`:** el cuerpo es un `Group` con las dos mallas del tubo. Boing, flotación, caída, temblor y cursor quedan igual.

## Verificación
- Tests de `WormTube`:
  - radio constante en el centro;
  - puntas cerradas;
  - caras delanteras hacia fuera;
  - normales unitarias;
  - sigue a la cadena.
- Tests de `readSkeleton`: longitudes, pose del modelo, y sin esqueleto, cadena vacía.
- En el navegador: tubo rosa liso y brillante, de frente con la forma del modelo y tumbado al caer.

## Nota
El GLB (1 MB) se sigue cargando solo para leer su esqueleto, es decir, 16 puntos. Si no se va a cambiar, se pueden dejar esos puntos en la configuración y dejar de descargarlo.
