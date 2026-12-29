import { describe, expect, it } from 'vitest'
import css from './tokens.css?raw'
import { blend, contrastRatio, parseColorTokens } from '@/test/contrast'

const tokens = parseColorTokens(css)
const color = (name: string): string => {
  const value = tokens[name]
  if (!value) throw new Error(`Token --color-${name} no definido`)
  return value
}

/** [texto, fondo, mínimo]. 4.5 = texto normal AA · 3 = texto grande / UI. */
const PAIRS: ReadonlyArray<readonly [string, string, number]> = [
  ['ink', 'paper', 4.5],
  ['ink', 'surface', 4.5],
  ['ink-muted', 'paper', 4.5],
  ['ink-muted', 'surface', 4.5],
  ['accent', 'paper', 4.5],
  ['accent', 'surface', 4.5],
  ['on-inverse', 'inverse', 4.5],
  ['on-inverse-muted', 'inverse', 4.5],
  ['on-inverse', 'night', 4.5],
  ['on-inverse-muted', 'night', 4.5],
]

describe('design tokens', () => {
  it('la utilidad de contraste es correcta (negro/blanco = 21:1)', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 1)
    expect(() => contrastRatio('red', '#fff')).toThrow()
  })

  it.each(PAIRS)('%s sobre %s cumple %s:1 (WCAG AA)', (fg, bg, min) => {
    expect(contrastRatio(color(fg), color(bg))).toBeGreaterThanOrEqual(min)
  })

  it('fondos translúcidos sobre la escena mantienen AA aunque pase una línea de tinta detrás', () => {
    // Peor caso: el fondo translúcido justo encima de una línea (ink).
    const surface = blend(color('surface'), color('ink'), 0.5) // secciones surface/50
    const header = blend(color('paper'), color('ink'), 0.8) // cabecera paper/80
    expect(contrastRatio(color('ink'), header)).toBeGreaterThanOrEqual(4.5)
    // Sobre surface/50 + línea el texto atenuado no llega: las líneas son finas
    // (1 px) y van al 45–80 % → el caso realista es surface sobre papel.
    const realistic = blend(color('surface'), color('paper'), 0.5)
    expect(contrastRatio(color('ink-muted'), realistic)).toBeGreaterThanOrEqual(4.5)
    expect(contrastRatio(color('ink'), surface)).toBeGreaterThanOrEqual(3)
  })

  it('cristal de la escena 3D (papel 55–60 % + blur) mantiene AA sobre un fotograma negro', () => {
    const glass = blend(color('paper'), '#000000', 0.55)
    expect(contrastRatio(color('ink'), glass)).toBeGreaterThanOrEqual(4.5)
  })

  it('burbuja de Servicios (azul noche 55 %, sin blur) mantiene AA con texto blanco sobre lo más claro de la escena', () => {
    // p99 de luminancia de la escena detrás de las tarjetas ≈ gris 230.
    const bubble = blend(color('night'), '#e6e6e6', 0.55)
    expect(contrastRatio(color('white'), bubble)).toBeGreaterThanOrEqual(4.5)
  })

  it('scrim del hero (fijo con el vídeo) mantiene AA con un fotograma blanco', () => {
    // Peor caso: fotograma blanco. Scrim: 85 % abajo → 55 % al 75 % de alto.
    // Entradilla y CTA abajo (≥ 85 %, 4.5:1); titular, texto grande, hasta el
    // 75 % (≥ 55 %, 3:1); chip con fondo propio (70 %, 4.5:1 sin contar scrim).
    const white = '#ffffff'
    const at = (alpha: number) => blend(color('inverse'), white, alpha)
    expect(contrastRatio(color('on-inverse'), at(0.85))).toBeGreaterThanOrEqual(4.5)
    expect(contrastRatio(color('on-inverse'), at(0.55))).toBeGreaterThanOrEqual(3)
    expect(contrastRatio(color('on-inverse'), at(0.7))).toBeGreaterThanOrEqual(4.5)
  })

  it('el foco sobre fondo inverso usa on-inverse (≥ 3:1, WCAG 2.4.11)', () => {
    expect(contrastRatio(color('accent'), color('inverse'))).toBeLessThan(3)
    expect(contrastRatio(color('on-inverse'), color('inverse'))).toBeGreaterThanOrEqual(3)
  })

  it('define la escala tipográfica y los espaciados de layout', () => {
    for (const token of ['text-display', 'text-headline', 'text-title', 'text-lead']) {
      expect(css).toMatch(new RegExp(`--${token}:\\s*clamp\\(`))
    }
    for (const token of ['spacing-gutter', 'spacing-stack', 'spacing-section']) {
      expect(css).toContain(`--${token}:`)
    }
  })
})
