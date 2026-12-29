/**
 * Gestos del personaje encima de la carrera (ver gestures.ts). Las poses se
 * construyen sobre el reposo del GLB (brazos colgando, ver bonePose.ts).
 */
export const GESTURES = {
  /**
   * Saludo al cargar: espera (s, tras la cortinilla), subir/agitar/bajar (s),
   * brazo arriba (rad), codo doblado ± vaivén (rad) y su ritmo (rad/s).
   */
  wave: { delay: 1.2, raise: 0.45, hold: 1.6, lower: 0.5, upper: 1.75, bend: 0.75, swing: 0.35, rate: 11 },
  /**
   * Pose pensativa: direcciones (marco del cuerpo: +x su izquierda, +y arriba,
   * +z delante) de brazo/antebrazo derechos (mano a la barbilla) e izquierdos
   * (cruzado bajo el codo); cabeza ladeada/inclinada (rad); velocidad de
   * entrada (1/s).
   */
  think: {
    upperR: [0.3, -0.45, 0.84],
    foreR: [0.55, 0.75, -0.36],
    upperL: [0.15, -0.8, 0.58],
    foreL: [-0.97, 0.16, 0.19],
    tilt: 0.15,
    nod: 0.12,
    rate: 2.5,
  },
  /**
   * Brazos movidos por el aire: rad por u/s cayendo y tope; al subir cuelgan
   * (rad por u/s y tope); aleteo (rad); ángulo con el que la pose pasa del
   * todo a la del aire; muelle (k, d).
   */
  arms: { gain: 0.18, max: 1.5, hangGain: 0.05, hang: 0.25, flutter: 0.12, blend: 0.4, spring: [60, 10] },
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
