import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Vector3 } from 'three'
import { aimBone, twistBone } from './aim'
import { nudgeBone } from './bones'

// How the hand is rolled during the hello (radians): upper arm and forearm (palm towards the user)
const WAVE_TWIST_ARM = 0.1
const WAVE_TWIST_FOREARM = 1.57

// Directions in the avatar's own frame (x = his left, y = up, z = forward)
const WAVE_UPPER_ARM = new Vector3(-1, 0.5, 0.15)
const waveForearm = new Vector3()
const SIT_LEFT_ARM = new Vector3(0.8, -0.6, 0)
const SIT_RIGHT_ARM = new Vector3(-0.8, -0.6, 0)
const SIT_LEFT_FOREARM = new Vector3(0.5, -0.85, 0.1)
const SIT_RIGHT_FOREARM = new Vector3(-0.5, -0.85, 0.1)

// Arms and legs for each pose: 'idle' | 'sit' | 'wave' | 'float'.
export function useLimbs(rig, pose, active = true) {
  const wave = useRef(0)
  const startedAt = useRef(null)

  useFrame(({ clock }, rawDt) => {
    const r = rig.current
    if (!r) return
    const dt = Math.min(rawDt, 0.05)
    const t = clock.elapsedTime
    const breathe = Math.sin(t * 1.6)

    // The hello timer starts only when the avatar is actually on screen
    if (active && startedAt.current === null) startedAt.current = t
    const since = startedAt.current === null ? 0 : t - startedAt.current

    if (pose === 'float') {
      // Weightless: arms and legs reach out in different rhythms, as if he is
      // trying to grab something that is not there.
      const a = Math.sin(t * 1.7)
      const b = Math.sin(t * 2.3 + 1)
      const c = Math.sin(t * 1.3 + 2)
      const d = Math.sin(t * 2.9 + 0.5)
      nudgeBone(r, 'LeftShoulder', 0, 0, 0.2)
      nudgeBone(r, 'RightShoulder', 0, 0, -0.2)
      nudgeBone(r, 'LeftArm', -0.6 + a * 0.6, 0, 1.1 + b * 0.5)
      nudgeBone(r, 'RightArm', -0.5 + c * 0.6, 0, -(1.1 + d * 0.5))
      nudgeBone(r, 'LeftForeArm', -0.5 + b * 0.5, 0, 0.2 * a)
      nudgeBone(r, 'RightForeArm', -0.5 + d * 0.5, 0, -0.2 * c)
      nudgeBone(r, 'LeftUpLeg', -0.5 + c * 0.5, 0, 0.35 + a * 0.2)
      nudgeBone(r, 'RightUpLeg', -0.4 + d * 0.5, 0, -(0.35 + b * 0.2))
      nudgeBone(r, 'LeftLeg', 0.5 + Math.max(0, b) * 0.6, 0, 0)
      nudgeBone(r, 'RightLeg', 0.5 + Math.max(0, a) * 0.6, 0, 0)
      return
    }

    if (pose === 'sit') {
      // Thighs forward, only slightly apart; the shins hang and kick, one after the other
      const kick = Math.sin(t * 2.4) * 0.45
      nudgeBone(r, 'LeftUpLeg', -1.3 + kick * 0.15, 0, 0.1)
      nudgeBone(r, 'RightUpLeg', -1.3 - kick * 0.15, 0, -0.1)
      nudgeBone(r, 'LeftLeg', 1.35 + kick, 0, 0)
      nudgeBone(r, 'RightLeg', 1.35 - kick, 0, 0)

      // Hands hold the sides of the ring: upper arms out and down, forearms down
      aimBone(r, 'LeftArm', 'LeftForeArm', SIT_LEFT_ARM, 1)
      aimBone(r, 'RightArm', 'RightForeArm', SIT_RIGHT_ARM, 1)
      aimBone(r, 'LeftForeArm', 'LeftHand', SIT_LEFT_FOREARM, 1)
      aimBone(r, 'RightForeArm', 'RightHand', SIT_RIGHT_FOREARM, 1)
      return
    }

    // Idle: arms sway gently with the breathing
    const swayL = Math.sin(t * 1.1) * 0.035
    const swayR = Math.sin(t * 1.1 + 2.2) * 0.035
    nudgeBone(r, 'LeftShoulder', 0, 0, breathe * 0.012)
    nudgeBone(r, 'RightShoulder', 0, 0, -breathe * 0.012)
    nudgeBone(r, 'LeftArm', swayL, 0, 0.04)
    nudgeBone(r, 'RightArm', swayR, 0, -0.04)
    nudgeBone(r, 'LeftForeArm', swayL * 0.6, 0, 0)
    nudgeBone(r, 'RightForeArm', swayR * 0.6, 0, 0)

    // Hello: the upper arm goes out to the side and slightly up, the forearm points
    // up and swings left and right in the same plane (never towards the camera).
    if (pose === 'wave') {
      // First hello 1.5s after he appears, then again every 10 seconds
      const phase = (since - 1.5) % 10
      const target = since > 1.5 && phase < 3.5 ? 1 : 0
      wave.current += (target - wave.current) * Math.min(1, dt * 3)
      const w = wave.current
      if (w > 0.001) {
        const sweep = Math.sin(t * 7) * 0.45
        aimBone(r, 'RightArm', 'RightForeArm', WAVE_UPPER_ARM, w)
        twistBone(r, 'RightArm', 'RightForeArm', WAVE_TWIST_ARM * w)
        aimBone(r, 'RightForeArm', 'RightHand', waveForearm.set(-0.2 + sweep, 1, 0.1), w)
        twistBone(r, 'RightForeArm', 'RightHand', WAVE_TWIST_FOREARM * w)
      }
    }
  })
}