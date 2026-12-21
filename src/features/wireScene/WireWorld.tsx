import { useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { BoxGeometry, BufferGeometry, EdgesGeometry, Float32BufferAttribute } from 'three'
import { scrollState } from '@/features/hero3d/scrollState'
import { cameraZ, streakSegments, trackSegments } from './geometry'
import { WIRE } from './wire.config'

const lines = (positions: number[]): BufferGeometry =>
  new BufferGeometry().setAttribute('position', new Float32BufferAttribute(positions, 3))

/** Material de línea: tinta, fina, con niebla (se funde con el papel a lo lejos). */
function Ink({ opacity }: { readonly opacity: number }) {
  return <lineBasicMaterial color={WIRE.colors.ink} transparent opacity={opacity} fog />
}

/**
 * Mundo de líneas: suelo en perspectiva, cajas en alambre y destellos.
 * La cámara avanza en z según el progreso de scroll (scrollState, fuera de
 * React) con amortiguación; mientras no llega al objetivo pide más frames
 * (frameloop "demand": en reposo, 0 frames).
 */
export function WireWorld() {
  const track = useMemo(() => lines(trackSegments()), [])
  const streaks = useMemo(() => lines(streakSegments()), [])
  const box = useMemo(() => new EdgesGeometry(new BoxGeometry(1, 1, 1)), [])
  const invalidate = useThree((s) => s.invalidate)
  const settled = useRef(false)

  useFrame(({ camera }, delta) => {
    const target = cameraZ(scrollState.progress)
    const k = 1 - Math.exp(-WIRE.damping * Math.min(delta, 0.1))
    camera.position.z += (target - camera.position.z) * k
    settled.current = Math.abs(target - camera.position.z) < 0.01
    if (!settled.current) invalidate()
  })

  return (
    <>
      <fog attach="fog" args={[WIRE.colors.paper, WIRE.fog.near, WIRE.fog.far]} />
      <lineSegments geometry={track}>
        <Ink opacity={WIRE.opacity.track} />
      </lineSegments>
      <lineSegments geometry={streaks}>
        <Ink opacity={WIRE.opacity.streaks} />
      </lineSegments>
      {WIRE.boxes.map(([x, z, w, h, d]) => (
        <lineSegments key={`${x}:${z}`} geometry={box} position={[x, h / 2, z]} scale={[w, h, d]}>
          <Ink opacity={WIRE.opacity.boxes} />
        </lineSegments>
      ))}
    </>
  )
}
