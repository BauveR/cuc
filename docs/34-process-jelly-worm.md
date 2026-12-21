# 34 · Cómo trabajamos: lombriz de gominola rosa al fondo

**Rama:** `feat/process-section`

## Comportamiento
Detrás del título fijo de «Cómo trabajamos» hay una lombriz de gominola rosa. Es el mismo material de gelatina de cristal del corredor, en un rosa más saturado que pasa a frambuesa en lo grueso.

- **Caída:** la primera vez que la zona entra en pantalla, cae desde arriba con gravedad. Lo hace en forma de S e inclinada, así que un extremo toca el suelo antes. La parte de arriba del lienzo se funde con una máscara, para que no se vea el borde al entrar.
- **Aterrizaje:** rebota blandita, se desparrama como una cuerda de gelatina y queda suelta en el suelo, debajo del contador.
- **En reposo:** temblor sutil de la superficie.
- **Con el cursor cerca:** tiembla más y se aparta un poco.
- **Reduced-motion:** aparece ya en reposo, sin caída, con un solo fotograma.
- **Sin WebGL o con GPU sin capacidad:** no aparece.

## Cómo
- **`worm/wormChain.ts`** (sin three, testeable) simula una cuerda Verlet de 16 puntos con:
  - tramos de longitud fija;
  - flexión mínima, para que no se doble del todo sobre sí misma;
  - suelo y = radio con rebote y rozamiento;
  - `push()` para el cursor;
  - `step()` devuelve el impacto, que alimenta el temblor.
- **`worm/wormRig.ts`:** la cadena mueve el esqueleto del GLB (`base → seg_00 … seg_13`). La base va al primer punto y cada hueso apunta su eje y al siguiente. No se trata el giro sobre el propio eje: el cuerpo es redondo y no se nota.
- **`worm/WormController.ts`:**
  - física en subpasos de 1/120 s;
  - temblor en el shader (`uWobble`) por impacto, en reposo y por el cursor;
  - el cursor se proyecta al suelo con un rayo.
- **`worm/wormParts.ts`:** las dos capas de gelatina con grosor fijo, sin frustum culling (los huesos se alejan de la pose de reposo), y las luces de color rosa y violeta para la translucidez.
- **`worm/WormCanvas.tsx` / `WormModel.tsx` / `WormLayer.tsx`:**
  - lienzo propio, en un chunk diferido de 6.5 kB;
  - solo dibuja en pantalla y con la pestaña visible;
  - se monta tras el load y según la GPU, como el corredor.
- **`runner/jellyShader.ts` / `jellyMaterial.ts`:** aceptan un `JellyLook`, el aspecto de cada gominola. El corredor sigue usando `LOOK` y la lombriz usa `WORM_LOOK`. Cada aspecto compila su propio programa.
- **Modelo:** se mueve de `public/images/lombriz.glb` a `public/models/lombriz.glb`, junto a `runner.glb`. Pesa 1 MB y se carga en diferido.
- **`ProcessSection`:** el título fijo deja hueco debajo para el suelo (`pb-44` / `md:pb-52`) y la capa va detrás (`-z-10`).

Los parámetros están en `worm/worm.config.ts`: `WORM` (caída, solver, forma inicial, temblor, cámara y luces) y `WORM_LOOK` (colores).

## Verificación
- **Tests:**
  - cadena: empieza arriba, en S e inclinada; cae con impacto, queda tumbada sobre el suelo, conserva las longitudes, acaba en reposo y el empujón la mueve;
  - rig: lee las longitudes y cada hueso queda en su punto;
  - capa: decorativa, con máscara; con reduced-motion no se anima; sin WebGL o sin GPU capaz no aparece; axe sin violaciones;
  - material: otro aspecto da otro programa y otro color.
  - En total, 417 tests en verde.
- **Build:** WormCanvas sale en su propio chunk.
- **En el navegador:**
  - cae inclinada con su sombra y reposa suelta bajo el contador, por detrás del texto;
  - con el cursor tiembla y se aparta.
