import { useEffect, useMemo, useRef, type RefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import { BackSide, BufferAttribute, BufferGeometry, Color, FrontSide, type Group } from 'three'
import { createGlassMaterial } from './glassMaterial'
import { TUBE } from './tube.config'
import { buildTube } from './tubeGeometry'

const geometry = (radius: number): BufferGeometry => {
  const { positions, indices } = buildTube(radius)
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(positions, 3))
  g.setIndex(new BufferAttribute(indices, 1))
  g.computeVertexNormals()
  return g
}

interface GlassTubeProps {
  /** Progreso 0–1 de los pasos (lo escribe TubeCanvas con ScrollTrigger). */
  readonly progress: RefObject<number>
}

/**
 * Núcleo blanco, filamento de neón, halo suave y cristal teñido por su luz (cara trasera más tenue, luego la
 * delantera: el orden evita cortes en la transparencia). Gira sobre su eje
 * vertical: TUBE.turns vueltas a lo largo de los pasos.
 */
export function GlassTube({ progress }: GlassTubeProps) {
  const group = useRef<Group>(null)
  const [glass, neon, core, glow] = useMemo(
    () => [geometry(TUBE.radius), geometry(TUBE.neonRadius), geometry(TUBE.coreRadius), geometry(TUBE.neon.glowRadius)],
    [],
  )
  const [back, front] = useMemo(() => {
    const { tint, base, edge, streak, inner } = TUBE.glass
    const neon = TUBE.neon.color
    return [
      createGlassMaterial({ tint, base: base * 0.5, edge: edge * 0.4, streak: 0, neon, inner, side: BackSide }),
      createGlassMaterial({ tint, base, edge, streak, neon, inner, side: FrontSide }),
    ]
  }, [])
  const [blue, white] = useMemo(() => [new Color(TUBE.neon.color), new Color(TUBE.neon.core)], [])

  useEffect(
    () => () => [glass, neon, core, glow, back, front].forEach((resource) => resource.dispose()),
    [glass, neon, core, glow, back, front],
  )

  useFrame(() => {
    if (group.current) group.current.rotation.y = TUBE.restAngle + progress.current * TUBE.turns * Math.PI * 2
  })

  return (
    <group ref={group}>
      <mesh geometry={neon} renderOrder={0}>
        <meshBasicMaterial color={blue} toneMapped={false} />
      </mesh>
      {/* Sin depthTest: el núcleo brilla a través del filamento que lo envuelve. */}
      <mesh geometry={core} renderOrder={1}>
        <meshBasicMaterial color={white} depthTest={false} toneMapped={false} />
      </mesh>
      <mesh geometry={glow} renderOrder={2}>
        <meshBasicMaterial color={blue} transparent opacity={TUBE.neon.glow} depthWrite={false} toneMapped={false} />
      </mesh>
      <mesh geometry={glass} material={back} renderOrder={3} />
      <mesh geometry={glass} material={front} renderOrder={4} />
    </group>
  )
}
