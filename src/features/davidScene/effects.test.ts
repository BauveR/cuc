import { describe, expect, it } from 'vitest'
import { effectsForGpu } from './effects'

describe('effectsForGpu', () => {
  it('escritorio desde tier 2; móvil solo tier 3; sin GPU detectada, nada', () => {
    expect(effectsForGpu({ tier: 1, isMobile: false })).toBe(false)
    expect(effectsForGpu({ tier: 2, isMobile: false })).toBe(true)
    expect(effectsForGpu({ tier: 2, isMobile: true })).toBe(false)
    expect(effectsForGpu({ tier: 3, isMobile: true })).toBe(true)
    expect(effectsForGpu(undefined)).toBe(false)
  })
})
