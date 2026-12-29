# 91 · Personaje: aspecto de burbuja de jabón

## Qué cambia

- El corredor del hero pasa de gelatina turquesa→azul a **burbuja de jabón**:
  cuerpo claro y translúcido con una **película iridiscente** (magenta, verde,
  oro, azul) que fluye por la superficie.
- Referencia visual: el shader de burbuja de jabón de Blender que facilitó el
  cliente (solo como inspiración; no se usa ningún archivo suyo).

## Cómo

- `src/features/runner/bubbleFilm.ts` (nuevo):
  - `filmGlsl(look)`: función `jFilm` de **interferencia de capa fina**. El
    grosor de la película (`filmMin`…`filmMax` nm) varía con la posición y el
    tiempo (bandas que se mueven). La diferencia de camino óptico
    `2·n·d·cosθt` contra λ = 650/532/450 nm da la reflectancia RGB.
  - `filmTail(look)`: suma la película sobre el reflejo del entorno
    (RoomEnvironment), más fuerte hacia los bordes (fresnel).
- `jellyShader.ts`: inyecta `filmTail` tras la refracción; el brillo del borde
  toma el color de la película en vez de blanco.
- `jellyMaterial.ts`: añade `filmGlsl` al fragment y `film` a la clave de caché.
- `runner.config.ts` `LOOK`: tintes casi blancos (`shallow` `#e6f4ff`, `deep`
  `#9fb4ff`), menos translucidez de color (`sss` 0.12), más transparente
  (`center` 0.32, `thickAlpha` 0.5) y parámetros nuevos `film`, `filmMin`,
  `filmMax`, `filmSpeed`.

## Ajustes rápidos

| Quiero…                       | Toca                         |
| ----------------------------- | ---------------------------- |
| Más / menos color             | `LOOK.film`                  |
| Bandas más finas o más anchas | `filmMin` / `filmMax`        |
| Que fluya más rápido          | `filmSpeed`                  |
| Más transparente              | `center`, `thickAlpha`       |

## Comprobado

- Hero en el navegador: burbuja iridiscente legible sobre el papel, sin
  errores en consola.
- `npm run check` en verde.
