import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import { SkeletonUtils } from 'three-stdlib'
import { AVATAR_URL } from './avatarConfig'
import { collectRig, lowerArms } from './bones'
import { useIdle } from './useIdle'
import { useLimbs } from './useLimbs'

// While floating he looks startled and curious, never calm
const FLOAT_MOODS = ['surprised', 'curious', 'surprised', 'thinking']

// motion: optional ref { scale } that moves him closer or further away (floating pose)
export default function AvatarModel({
  pose = 'idle',
  rotationY = 0,
  onReady,
  active = true,
  motion,
}) {
  const { scene } = useGLTF(AVATAR_URL)
  const model = useMemo(() => SkeletonUtils.clone(scene), [scene])
  const rig = useRef(null)
  const group = useRef()
  const gaze = useRef({ yaw: 0, twist: 0, sway: 0, u: 0 })
  const floating = pose === 'float'

  useEffect(() => {
    const r = collectRig(model)
    rig.current = r // poses work even if the arm fix below fails
    try {
      lowerArms(model, r)
    } catch (error) {
      console.warn('[avatar] lowerArms failed', error)
    }
    onReady?.()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [model])

  // While floating he looks around nervously instead of following the mouse
  useIdle(rig, !floating, gaze, floating ? FLOAT_MOODS : true)

  useFrame((state) => {
    if (!floating || !group.current) return
    const t = state.clock.elapsedTime
    // Slow tumble around his centre of mass, like a body in zero gravity
    group.current.rotation.set(
      Math.sin(t * 0.31) * 0.55,
      t * 0.22,
      Math.sin(t * 0.23 + 1) * 0.6
    )
    // Coming closer or going further is done here, in 3D, never with CSS scale
    group.current.scale.setScalar(motion?.current?.scale ?? 1)
    gaze.current.yaw = Math.sin(t * 0.9) * 0.8
    gaze.current.twist = Math.sin(t * 0.8) * 0.2
  })

  useLimbs(rig, pose, active)

  return (
    <group ref={group} rotation={[0, rotationY, 0]}>
      {/* When floating, rotate around his hips instead of his feet */}
      <group position={[0, floating ? -0.95 : 0, 0]}>
        <primitive object={model} />
      </group>
    </group>
  )
}