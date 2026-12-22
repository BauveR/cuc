/**
 * Matcher de Testing Library para importes pintados con <Amount>: la moneda va en
 * su propio <span>, así que el texto completo solo está en el textContent.
 */
/** Como el normalizador por defecto: el espacio duro (\u00a0) cuenta como espacio. */
const norm = (s: string): string => s.replace(/\s+/g, ' ').trim()

export const money =
  (text: string) =>
  (_content: string, element: Element | null): boolean =>
    element?.classList.contains('money') === true && norm(element.textContent ?? '') === norm(text)
