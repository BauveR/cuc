import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { BufferGeometry, Color, Float32BufferAttribute, Fog, LineBasicMaterial } from 'three'
import { scrollState } from '@/features/hero3d/scrollState'
import { cameraZ, sphereSegments, streakSegments, trackSegments } from './geometry'
import { onSceneTheme, sceneTheme } from './sceneTheme'
import { WIRE } from './wire.config'

const lines = (positions: number[]): BufferGeometry =>
  new BufferGeometry().setAttribute('position', new Float32BufferAttribute(positions, 3))

/** Material de línea: fina, con niebla (se funde con el fondo a lo lejos). */
const ink = (opacity: number, color: string = WIRE.colors.ink) =>
  new LineBasicMaterial({ color, transparent: true, opacity })

const DAY = { line: new Color(WIRE.colors.ink), sphere: new Color(WIRE.colors.sphere), fog: new Color(WIRE.colors.paper) }
const NIGHT = { line: new Color(WIRE.night.line), fog: new Color(WIRE.night.background) }

/**
 * Mundo de líneas: suelo en perspectiva, esferas en alambre y destellos.
 * La cámara avanza en z según el progreso de scroll (scrollState, fuera de
 * React) con amortiguación. De día las esferas van en gris claro y el resto en
 * tinta; de noche (sceneTheme) líneas y niebla se funden a blanco sobre azul. Mientras algo no llega a su objetivo pide más frames
 * (frameloop "demand": en reposo, 0 frames).
 */
export function WireWorld() {
  const track = useMemo(() => lines(trackSegments()), [])
  const streaks = useMemo(() => lines(streakSegments()), [])
  const sphere = useMemo(() => lines(sphereSegments()), [])
  const materials = useMemo(
    () => ({ track: ink(WIRE.opacity.track), streaks: ink(WIRE.opacity.streaks), spheres: ink(WIRE.opacity.spheres, WIRE.colors.sphere) }),
    [],
  )
  const fog = useMemo(() => new Fog(WIRE.colors.paper, WIRE.fog.near, WIRE.fog.far), [])
  const invalidate = useThree((s) => s.invalidate)
  const night = useRef(sceneTheme.night ? 1 : 0)

  useEffect(() => onSceneTheme(() => invalidate()), [invalidate])
  useEffect(() => () => Object.values(materials).forEach((m) => m.dispose()), [materials])

  useFrame(({ camera }, delta) => {
    const step = (damping: number) => 1 - Math.exp(-damping * Math.min(delta, 0.1))
    const target = cameraZ(scrollState.progress)
    camera.position.z += (target - camera.position.z) * step(WIRE.damping)

    const goal = sceneTheme.night ? 1 : 0
    night.current += (goal - night.current) * step(WIRE.night.damping)
    if (Math.abs(goal - night.current) < 0.002) night.current = goal
    fog.color.lerpColors(DAY.fog, NIGHT.fog, night.current)
    materials.track.color.lerpColors(DAY.line, NIGHT.line, night.current)
    materials.streaks.color.lerpColors(DAY.line, NIGHT.line, night.current)
    materials.spheres.color.lerpColors(DAY.sphere, NIGHT.line, night.current)

    if (Math.abs(target - camera.position.z) >= 0.01 || night.current !== goal) invalidate()
  })

  return (
    <>
      <primitive object={fog} attach="fog" />
      <lineSegments geometry={track} material={materials.track} />
      <lineSegments geometry={streaks} material={materials.streaks} />
      {WIRE.spheres.map(([x, z, r, lift]) => (
        <lineSegments key={`${x}:${z}`} geometry={sphere} material={materials.spheres} position={[x, r + lift, z]} scale={r} />
      ))}
    </>
  )
}
