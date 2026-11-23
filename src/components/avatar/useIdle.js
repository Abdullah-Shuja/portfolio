import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { nudgeBone, setMorph } from './bones'
import { MOODS, MOOD_ORDER, MOOD_SECONDS } from './expressions'

const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
const NO_GAZE = { yaw: 0, twist: 0, sway: 0, u: 0 }

// Head, eyes, torso, face and blinking.
// follow: look at the mouse (false = look straight ahead, used while walking)
// gaze:   optional ref { yaw, twist, sway, u } driven by the walking logic
export function useIdle(rig, follow = true, gaze, moods = true) {
  const gl = useThree((s) => s.gl)
  const mouse = useRef(null)
  const ptr = useRef({ x: 0, y: 0 })
  const look = useRef({ x: 0, y: 0 })
  const blink = useRef({ next: 2, t: -1 })
  const speed = useRef(0)
  const face = useRef({ smile: 0, cheek: 0, browIn: 0, browOut: 0, squint: 0 })

  // Listen to the mouse on the whole page, not only over the canvas
  useEffect(() => {
    const move = (e) => { mouse.current = { x: e.clientX, y: e.clientY } }
    const leave = () => { mouse.current = null }
    window.addEventListener('pointermove', move, { passive: true })
    document.documentElement.addEventListener('pointerleave', leave)
    return () => {
      window.removeEventListener('pointermove', move)
      document.documentElement.removeEventListener('pointerleave', leave)
    }
  }, [])

  useFrame(({ clock }, rawDt) => {
    if (!rig.current) return
    const r = rig.current
    const dt = Math.min(rawDt, 0.05) // avoid a jump when rendering resumes
    const t = clock.elapsedTime
    const k = 1 - Math.pow(0.001, dt)
    const g = gaze?.current ?? NO_GAZE

    // Mouse position relative to the avatar, in the range -1..1
    let tx = 0
    let ty = 0
    if (follow && mouse.current) {
      const rect = gl.domElement.getBoundingClientRect()
      const cx = rect.left + rect.width / 2
      const cy = rect.top + rect.height * 0.3 // roughly where the head is
      tx = clamp((mouse.current.x - cx) / (window.innerWidth * 0.5), -1, 1)
      ty = clamp(-(mouse.current.y - cy) / (window.innerHeight * 0.5), -1, 1)
    }

    // Smooth the target first, so there is no jump near or far from the avatar
    const px = ptr.current.x
    const py = ptr.current.y
    ptr.current.x += (tx - px) * (1 - Math.pow(0.005, dt))
    ptr.current.y += (ty - py) * (1 - Math.pow(0.005, dt))
    const moved = Math.hypot(ptr.current.x - px, ptr.current.y - py) / Math.max(dt, 0.001)
    speed.current += (Math.min(moved, 3) - speed.current) * 0.08

    look.current.x += (ptr.current.x * 0.55 - look.current.x) * k
    look.current.y += (-ptr.current.y * 0.25 - look.current.y) * k
    const { x: yaw, y: pitch } = look.current

    const breathe = Math.sin(t * 1.6)
    const slow = Math.sin(t * 0.7)

    // Facial mood: blend smoothly towards the current mood
    const order = Array.isArray(moods) ? moods : MOOD_ORDER
    const moodName = order[Math.floor(t / MOOD_SECONDS) % order.length]
    const target = moods ? MOODS[moodName] : MOODS.calm
    const f = face.current
    const km = Math.min(1, dt * 2.5)

    for (const key in target) f[key] += (target[key] - f[key]) * km

    const intro = Math.min(t / 2, 1)
    const smile = (f.smile + speed.current * 0.03 + g.u * 0.07) * intro
    setMorph(r, 'mouthSmileLeft', smile)
    setMorph(r, 'mouthSmileRight', smile)
    setMorph(r, 'cheekSquintLeft', f.cheek * intro)
    setMorph(r, 'cheekSquintRight', f.cheek * intro)
    setMorph(r, 'browInnerUp', f.browIn * intro)
    setMorph(r, 'browOuterUpLeft', f.browOut * intro)
    setMorph(r, 'browOuterUpRight', f.browOut * intro)
    setMorph(r, 'eyeSquintLeft', f.squint * intro)
    setMorph(r, 'eyeSquintRight', f.squint * intro)

    // Eyes follow the head a little
    nudgeBone(r, 'LeftEye', pitch * 0.25, yaw * 0.22 + g.yaw * 0.15, 0)
    nudgeBone(r, 'RightEye', pitch * 0.25, yaw * 0.22 + g.yaw * 0.15, 0)

    // Body: slight slouch, breathing, weight shift, and the walking twist
    nudgeBone(r, 'Hips', 0, yaw * 0.08 - g.twist * 0.7, slow * 0.015 + g.sway)
    nudgeBone(r, 'Spine', 0.05, yaw * 0.1 + g.twist * 0.4, -slow * 0.015)
    nudgeBone(r, 'Spine1', 0.03 + breathe * 0.008, yaw * 0.1 + g.twist * 0.3, 0)
    nudgeBone(r, 'Spine2', 0.02 + breathe * 0.014, yaw * 0.1 + g.twist * 0.3, 0)

    // Head and neck
    nudgeBone(r, 'Neck', pitch * 0.4 - 0.035, yaw * 0.35 + g.yaw * 0.4, 0)
    nudgeBone(r, 'Head', pitch * 0.6 - 0.035, yaw * 0.55 + g.yaw * 0.6, -yaw * 0.05)

    // Blinking
    const b = blink.current
    if (t > b.next && b.t < 0) b.t = 0
    if (b.t >= 0) {
      b.t += dt / 0.15
      const v = Math.sin(Math.min(b.t, 1) * Math.PI)
      setMorph(r, 'eyeBlinkLeft', v)
      setMorph(r, 'eyeBlinkRight', v)
      if (b.t >= 1) { b.t = -1; b.next = t + 2 + Math.random() * 3 }
    }
  })
}