# 75 · David de cristal (oficina)

El busto y el pedestal de la primera escena de Integraciones pasan de mármol
(material `Piedra` del GLB + mármol procedural) a cristal.

## Cómo

- `glass.ts` sustituye el material `Piedra` por un `MeshPhysicalMaterial` con
  transmisión: refracta lo que hay detrás (cielo, dunas, palmeras), tiñe en las
  zonas gruesas y refleja el entorno horneado de la escena.
- Busto y pedestal tienen el mismo aspecto, pero un material cada uno.
- Sin sombras: un cristal así apenas las da.
- La entrada `Piedra` sale de `surfaces.config.ts` (el tipo `marble` sigue
  disponible en el shader por si se vuelve a usar).

## Trampa: GLB cuantizado

El GLB usa `KHR_mesh_quantization`: vértices enteros y mallas con escala
~0,0002. three multiplica el grosor de transmisión por la escala de la malla,
así que 1,5 m se quedaban en 0,3 mm: el cristal no refractaba ni teñía y
parecía un fantasma. `applyGlass` divide el grosor por la escala de cada malla
(por eso un material por malla).

## Ajustes (`glass.config.ts`)

| Valor | Ahora | Efecto |
| --- | --- | --- |
| `roughness` | 0,08 | 0,04 limpio pero con destellos en los rizos; 0,14 lechoso |
| `thickness` | 1,5 | Cuánto deforma el fondo |
| `attenuationColor` / `attenuationDistance` | `#e6e0ff` / 5 | Tinte lavanda suave; con 1,2 quedaba azul cobalto |
| `specular` | 0,6 | Brillo de las luces; a 1 los destellos crecían con el bloom |
| `ior` | 1,5 | Vidrio |

## Coste

La transmisión dibuja otra vez lo opaco de la escena en cada fotograma. Si en
gráficas modestas va justo, se puede bajar `gl.transmissionResolutionScale`.
