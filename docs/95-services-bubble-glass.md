# 95 · Servicios: tarjetas de burbuja de cristal

## Qué cambia

- **Cristal transparente, sin esmerilar.** Se quita el blur, así que la
  escena 3D se ve nítida detrás. La tarjeta lleva:
  - un tinte azul noche al 55–62 %;
  - un **borde iridiscente** de pompa de jabón (rosa → celeste → verde →
    oro);
  - un brillo especular arriba a la izquierda;
  - texto blanco con una sombra suave.
- **Desktop: más aire.** Los márgenes laterales pasan de 6vw a 10vw y hay más
  aire arriba y abajo. En pantallas bajas se mantiene el recorte, para que
  quepan los cinco servicios.
- **Jerarquía.** El **nombre del servicio** ("Web y desarrollo", "SEO"…) es
  ahora el título (h3, grande) y enlaza a su página. La frase ("Webs y
  software a tu medida.") pasa a texto normal en semibold, y la descripción
  queda debajo, algo más tenue.

## Por qué este tinte

La escena va del pastel claro (el póster) al azul noche. Sin blur:

- Con un cristal claro y texto oscuro, no se lee en los fotogramas oscuros.
- Con un cristal casi incoloro y texto blanco, no se lee en los claros.

Medí la luminancia de la escena detrás de las tarjetas: p95 0.75 y p99 ≈ gris
230. Un tinte azul noche al 55 % da 4.8:1 con texto blanco en ese peor caso
(AA). El test está en `tokens.test.ts`.

## Cómo

- `src/sections/glass.ts`: nuevo `BUBBLE`. El borde es un `::after` con
  degradado cónico, recortado a 1.5 px con
  `mask: … content-box exclude, …`, para que no tiña el interior. El brillo
  es un `::before`. `GLASS`, el cristal claro, se queda para Integraciones en
  las páginas de servicio.
- `ServicesGlass.tsx`:
  - las tarjetas usan `BUBBLE`;
  - el h3 es el nombre, con el número decorativo delante y la flecha;
  - `lg:px-[10vw]`, con más padding vertical.
- `ServicesSection.test.tsx`: los títulos y enlaces se comprueban por el
  nombre del servicio.
- `tokens.test.ts`: contraste de la burbuja con texto blanco sobre gris 230.

## Comprobado

- Navegador:
  - sobre el atardecer y sobre la escena nocturna, el texto se lee;
  - la escena se ve nítida a través del cristal;
  - el borde iridiscente queda solo en el contorno;
  - sin errores en consola.
- `npm run check`: 541 tests en verde.
