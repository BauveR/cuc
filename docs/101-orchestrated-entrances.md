# 101 · Fase 1, paso 3: entrada común y orquestada de las secciones

Parte de la Fase 1 del análisis de ritmo: alturas y entradas orquestadas.

## Problema

Cada sección animaba a su manera: siete sistemas distintos. En SEO, Casos y
Contacto solo se revelaba el título, y el resto aparecía de golpe. El sitio
perdía dinamismo justo en la parte de conversión.

## Qué cambia

- **`useEntrances`** (`src/features/scroll/`), montado una vez en `App`:
  - recoge todos los `[data-entrance]` de la página;
  - los agrupa cuando llegan a la vez (`ScrollTrigger.batch`);
  - los hace entrar en cascada, **una sola vez**: suben 32 px y aparecen.
- **El mismo ritmo que los títulos** (`RevealText`): disparo `top 85%`,
  curva `expo.out`, 0,9 s y 0,09 s entre elementos. La secuencia se lee como
  una sola:
  1. antetítulo;
  2. título por líneas;
  3. entradilla;
  4. tarjetas.
- **Marcados:**
  - en todo `Heading`: antetítulo y entradilla;
  - SEO: las 4 tarjetas y la nota;
  - Casos: las 3 tarjetas;
  - Contacto: los 4 puntos de confianza y el formulario.
- **Intactos**, porque tienen su propia animación ligada al scroll: hero, Por
  qué, Servicios, Planes, Proceso y Sectores.
- Atributo propio `data-entrance`. `data-enter` ya lo usa `useSideEntrance`
  en Sectores, y mezclarlos animaría dos veces.
- **Accesibilidad:**
  - solo se animan opacity y transform, así que el contenido sigue en el árbol
    accesible;
  - con reduced-motion no se oculta ni se anima nada.

## Comprobado

- `useEntrances.test.tsx`:
  - oculta y anima en cascada con el ritmo de los títulos;
  - ignora `data-enter`;
  - con reduced-motion no hace nada.
- Navegador:
  - cascada en SEO y en Casos;
  - Contacto y Sectores sin animaciones dobles;
  - tras recorrer la página no queda ningún elemento oculto;
  - sin errores en la consola.
- `npm run check`: 539 tests en verde.
