/**
 * Gestos del personaje encima de la animación (ver gestures.ts). Las poses se
 * construyen sobre el reposo del GLB (brazos colgando, ver bonePose.ts).
 */
export const GESTURES = {
  /**
   * Saludo al cargar: espera (s, tras la cortinilla), subir/agitar/bajar (s),
   * brazo arriba (rad), codo doblado ± vaivén (rad) y su ritmo (rad/s).
   */
  wave: { delay: 1.2, raise: 0.45, hold: 1.6, lower: 0.5, upper: 1.75, bend: 0.75, swing: 0.35, rate: 11 },
  /**
   * Flotando (gravedad cero, ver floatLimbs.ts), en rad y rad/s: brazos
   * abiertos `open` ± `openSway`, vaivén adelante/atrás `swing`, codo `bend`
   * ± `bendSway`, cuánto suben al bajar `drag`; piernas: muslo `lift` ±
   * `swing`, separación `spread`, rodilla `bend` ± `bendSway`, cuánto se
   * quedan atrás al subir `drag`. `rate`: entrada/salida de la pose (1/s).
   */
  float: {
    arms: { open: 0.9, openSway: 0.35, swing: 0.35, bend: 0.35, bendSway: 0.3, drag: 0.12, rate: 0.9 },
    legs: { lift: 0.25, swing: 0.3, spread: 0.12, bend: 0.45, bendSway: 0.3, drag: 0.1, rate: 0.75 },
    rate: 3,
  },
} as const
