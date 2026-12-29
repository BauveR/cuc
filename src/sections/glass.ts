/**
 * Tarjetas de cristal sobre la escena 3D (Servicios, Integraciones).
 * Cristal claro (tinta sobre papel translúcido + blur): se lee igual sobre los
 * tonos pastel que sobre la escena nocturna. Contraste comprobado con el peor
 * caso (fotograma negro) en tokens.test.ts: 55 % es el mínimo para AA.
 */
export const GLASS =
  'rounded-2xl border border-paper/40 bg-linear-160 from-paper/60 to-paper/55 p-5 text-ink shadow-[inset_0_1px_0_rgb(255_255_255/0.5),0_24px_60px_rgb(20_20_20/0.15)] backdrop-blur-[16px] backdrop-saturate-150'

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
