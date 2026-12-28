import { afterEach, describe, expect, it, vi } from 'vitest'
import { onSceneTheme, sceneTheme, setNight } from './sceneTheme'

describe('sceneTheme', () => {
  afterEach(() => setNight(false))

  it('marca <html data-scene="night"> y avisa solo cuando cambia', () => {
    const listener = vi.fn()
    const off = onSceneTheme(listener)
    setNight(true)
    setNight(true)
    expect(sceneTheme.night).toBe(true)
    expect(document.documentElement).toHaveAttribute('data-scene', 'night')
    expect(listener).toHaveBeenCalledTimes(1)
    setNight(false)
    expect(document.documentElement).not.toHaveAttribute('data-scene')
    off()
    setNight(true)
    expect(listener).toHaveBeenCalledTimes(2)
  })
})
