import { useEffect, useState } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import AvatarModel from './AvatarModel'

const BUST = { position: [0, 1.52, 1.95], target: [0, 1.46, 0], fov: 28 }

// Renders at a fixed frame rate instead of every screen refresh (saves power on weak laptops)
function Ticker({ fps, active }) {
  const invalidate = useThree((s) => s.invalidate)
  useEffect(() => {
    if (!active) return
    const id = setInterval(invalidate, 1000 / fps)
    return () => clearInterval(id)
  }, [fps, active, invalidate])
  return null
}

export default function AvatarScene({
  active = true,
  pose = 'idle',
  camera = BUST,
  rotationY = 0,
  fps = 0, // 0 = every frame
  dpr = [1, 1.5],
  motion,
  children, // extra 3D objects (for example the ring on the Work page)
}) {
  const [ready, setReady] = useState(false)
  // After loading, render for a moment even if off screen, so shaders and
  // textures are prepared before the avatar is seen (no sudden pop or stutter).
  const [warm, setWarm] = useState(true)

  useEffect(() => {
    if (!ready) return
    const id = setTimeout(() => setWarm(false), 1200)
    return () => clearTimeout(id)
  }, [ready])

  const running = active || warm
    const shown = ready && active && !warm

  return (
    <Canvas
      flat
      dpr={dpr}
      // Hidden until it is on screen, then fades in smoothly
      style={{ opacity: shown ? 1 : 0, transition: 'opacity 0.9s ease' }}
      frameloop={fps ? 'demand' : running ? 'always' : 'never'}
      camera={{ position: camera.position, fov: camera.fov }}
      onCreated={({ camera: cam }) => cam.lookAt(...camera.target)}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
    >
      {fps > 0 && <Ticker fps={fps} active={running} />}
      <hemisphereLight args={['#e6eeff', '#3a3228', 1.5]} />
      <directionalLight position={[1.5, 2.5, 3]} intensity={2.6} color="#fff1dc" />
      <directionalLight position={[-3, 2, 1]} intensity={1.2} color="#8ab4ff" />
      <directionalLight position={[0, 2, -3]} intensity={1.6} color="#6f9cff" />
      <AvatarModel
        pose={pose}
        rotationY={rotationY}
        active={shown}
        motion={motion}
        onReady={() => setReady(true)}
      />
      {children}
    </Canvas>
  )
}