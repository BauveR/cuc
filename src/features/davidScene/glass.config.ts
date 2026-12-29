/**
 * Cristal del David y su pedestal en la oficina (sustituye al material
 * `Piedra` del GLB). Material físico con transmisión: refracta lo que hay detrás.
 */
export const GLASS = {
  /** Material del GLB que pasa a ser cristal. */
  material: 'Piedra',
  color: '#ffffff',
  /** 0 = pulido; subirlo esmerila (difumina el fondo a través del cristal). */
  roughness: 0.08,
  /** Índice de refracción del vidrio. */
  ior: 1.5,
  /** Grosor aparente (m): cuánto se deforma el fondo. */
  thickness: 1.5,
  /** Tinte que gana fuerza en las zonas gruesas, cada `attenuationDistance` m. */
  attenuationColor: '#e6e0ff',
  attenuationDistance: 5,
  /** Brillo especular: a 1 los rizos daban destellos que el bloom agrandaba. */
  specular: 0.6,
} as const
