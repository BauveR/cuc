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
   * Flotando (gravedad cero, ver floatLimbs.ts), en rad y rad/s. Postura neutra
   * de astronauta: brazos abiertos `open` y hacia delante `forward`, codo
   * `elbow`; caderas `hip`, rodillas `knee`, pies estirados `foot`; columna
   * curvada `curl`. `sway`: vaivén lento alrededor de la pose, a `rate`.
   * `drag`: cuánto suben los brazos al bajar (y las piernas se quedan atrás);
   * `trail`: cuánto se van hacia atrás con la rapidez. `lag`: muelle de la
   * inercia (rigidez 1/s², amortiguación 1/s; bajo = más rebote), con la
   * rapidez limitada a `maxSpeed`. `rate`: entrada/salida de la pose (1/s).
   */
  float: {
    arms: { open: 0.55, forward: 0.7, elbow: 0.95, sway: 0.12, elbowSway: 0.15, drag: 0.1, trail: 0.12, rate: 0.55 },
    legs: { hip: 0.5, knee: 0.85, foot: 0.35, spread: 0.1, sway: 0.1, kneeSway: 0.15, drag: 0.08, trail: 0.1, rate: 0.45 },
    spine: { curl: 0.12, sway: 0.05, trail: 0.04, rate: 0.35 },
    lag: { stiffness: 9, damping: 3.2, maxSpeed: 2.6 },
    rate: 3,
  },
} as const
