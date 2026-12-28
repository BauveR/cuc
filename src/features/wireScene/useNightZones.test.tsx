import { afterEach, describe, expect, it, vi } from 'vitest'
import { render } from '@testing-library/react'
import { ScrollTrigger } from '@/lib/gsap'
import { sceneTheme } from './sceneTheme'
import { useNightZones } from './useNightZones'

type Toggle = (self: { isActive: boolean }) => void

function Probe() {
  useNightZones()
  return null
}

/** Las zonas ya están en la página cuando se monta el fondo (como en App). */
function Page() {
  return (
    <>
      <section data-tone="night" />
      <section data-tone="night" />
      <Probe />
    </>
  )
}

describe('useNightZones', () => {
  afterEach(() => vi.restoreAllMocks())

  it('noche mientras alguna sección tone="night" está en la franja central', () => {
    const toggles: Toggle[] = []
    vi.spyOn(ScrollTrigger, 'create').mockImplementation(((vars: { onToggle: Toggle }) => {
      toggles.push(vars.onToggle)
      return { kill: () => undefined } as never
    }) as never)
    const { unmount } = render(<Page />)
    expect(toggles).toHaveLength(2)

    toggles[0]?.({ isActive: true })
    toggles[1]?.({ isActive: true })
    toggles[0]?.({ isActive: false })
    expect(sceneTheme.night).toBe(true)
    toggles[1]?.({ isActive: false })
    expect(sceneTheme.night).toBe(false)

    toggles[0]?.({ isActive: true })
    unmount()
    expect(sceneTheme.night).toBe(false)
  })
})
