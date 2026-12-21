# 52 · Se retira el bowl 3D de «Cómo trabajamos»

**Rama:** `feat/process-section`

Por decisión del cliente se quitan de la sección los elementos 3D: el bowl de cristal, la lombriz y los corazones de gominola (docs 34–51). Se mantiene el diseño del doc 33: título fijo, contador del paso activo y pasos que se encienden sobre un raíl.

## Qué se quita
- `src/features/worm/` completo: física, vistas, entrada del cursor, configuración y tests.
- En `ProcessSection`: la capa `WormLayer`, el cálculo de caídas por paso (`drops`, `useMediaQuery`) y la altura fija de la columna.
- En `useStepProgress`: `reached`, que solo usaba el bowl. Vuelve a devolver el índice activo. Se conserva `onLeave`, para que el contador no se quede atrás al pasar de largo con un scroll rápido o con el menú.

## Qué se conserva
`JellyLook` en el material de gominola del corredor (`jellyShader`/`jellyMaterial`): un aspecto por figura, genérico y con su test, que ya no depende de la lombriz.

## Copia
- **Fuera del repo:** copia completa en el equipo del autor, con el código, los docs 34–51, los originales y los parches de la rama.
- **En el repo local:** la etiqueta `archive/process-bowl-3d` apunta al último commit con el bowl. Para recuperarlo: `git checkout archive/process-bowl-3d -- src/features/worm src/sections`.

## Verificación
- `tsc`, ESLint, 408 tests y `vite build` en verde; ya no se genera el chunk del bowl.
- En el navegador: la sección muestra título fijo, contador y pasos, sin errores en la consola.
