/**
 * Tarjetas de cristal sobre la escena 3D (Servicios, Integraciones).
 * Cristal claro (tinta sobre papel translúcido + blur): se lee igual sobre los
 * tonos pastel que sobre la escena nocturna. Contraste comprobado con el peor
 * caso (fotograma negro) en tokens.test.ts: 55 % es el mínimo para AA.
 */
export const GLASS =
  'rounded-2xl border border-paper/40 bg-linear-160 from-paper/60 to-paper/55 p-5 text-ink shadow-[inset_0_1px_0_rgb(255_255_255/0.5),0_24px_60px_rgb(20_20_20/0.15)] backdrop-blur-[16px] backdrop-saturate-150'

/**
 * Burbuja de cristal (Servicios): sin esmerilar (sin blur), la escena se ve
 * nítida detrás. Tinte azul noche al 55–62 % (55 % es el mínimo para AA con
 * texto blanco sobre los fotogramas más claros, ver tokens.test.ts), borde
 * iridiscente de pompa de jabón, brillo especular arriba a la izquierda y
 * sombra de texto suave.
 */
export const BUBBLE =
  'relative isolate rounded-3xl bg-linear-160 from-night/55 to-night/62 p-5 text-white [text-shadow:0_1px_2px_rgb(0_0_0/0.35)] ' +
  'shadow-[inset_0_1px_1px_rgb(255_255_255/0.45),inset_0_-14px_28px_rgb(157_232_255/0.08),0_20px_50px_rgb(10_5_30/0.25)] ' +
  // Brillo especular (detrás del texto).
  'before:pointer-events-none before:absolute before:inset-0 before:-z-10 before:rounded-[inherit] before:bg-[radial-gradient(120%_70%_at_15%_0%,rgb(255_255_255/0.16),transparent_55%)] ' +
  // Borde iridiscente: degradado cónico recortado a 1.5 px con máscara (no tiñe el interior).
  'after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:p-[1.5px] ' +
  'after:[background:conic-gradient(from_210deg,rgb(255_157_226/0.9),rgb(157_232_255/0.9),rgb(200_255_157/0.85),rgb(255_227_157/0.9),rgb(255_157_226/0.9))] ' +
  'after:[mask:linear-gradient(#000_0_0)_content-box_exclude,linear-gradient(#000_0_0)]'

/** Móvil/tablet con animación: todas en el mismo hueco (abajo) para relevarse. */
export const STACK = 'max-lg:motion-safe:col-start-1 max-lg:motion-safe:row-start-1 self-end lg:self-auto'

/** ≥ 1024 px: titular arriba a la izquierda; tarjetas alternando derecha/izquierda (hasta 5). */
export const CELL = [
  'lg:col-start-3 lg:row-start-2',
  'lg:col-start-1 lg:row-start-3',
  'lg:col-start-3 lg:row-start-3',
  'lg:col-start-1 lg:row-start-4',
  'lg:col-start-3 lg:row-start-4',
] as const

/** Rejilla a pantalla completa: tres columnas con el centro libre para la escena. */
export const GLASS_GRID =
  'absolute inset-0 grid content-end gap-3 px-gutter pt-[calc(var(--spacing-header)+var(--spacing-gutter))] pb-gutter motion-reduce:relative motion-reduce:min-h-svh lg:grid-cols-[3fr_4fr_3fr] lg:grid-rows-[1fr_repeat(3,auto)_1fr] lg:content-stretch lg:gap-x-gutter lg:gap-y-4'

/** Titular de la tarjeta de cabecera. */
export const GLASS_TITLE = 'text-[length:clamp(1.75rem,2.4vw,2.75rem)] leading-[0.95] font-semibold tracking-[-0.03em]'

export const index = (i: number): string => String(i + 1).padStart(2, '0')
