import { Quaternion, Vector3 } from 'three'

const posA = new Vector3()
const posB = new Vector3()
const cur = new Vector3()
const goal = new Vector3()
const tn = new Vector3()
const axis = new Vector3()
const qFrame = new Quaternion()
const qFrameInv = new Quaternion()
const qDelta = new Quaternion()
const qBone = new Quaternion()
const qParent = new Quaternion()

const boneMaps = new WeakMap()
const restRotations = new WeakMap()
const warned = new Set()

// Looks bones up by name straight from the model, ignoring any "mixamorig" prefix
function find(rig, name) {
  let map = boneMaps.get(rig.root)
  if (!map) {
    map = new Map()
    rig.root.traverse((o) => {
      if (o.name) map.set(o.name.replace(/^mixamorig:?/i, ''), o)
    })
    boneMaps.set(rig.root, map)
  }
  const bone = map.get(name)
  if (!bone && !warned.has(name)) {
    warned.add(name)
    console.warn('[avatar] bone not found:', name)
  }
  return bone
}

// Every frame the bone starts again from its resting rotation, so the result
// is always absolute and nothing can pile up from frame to frame.
function resetToRest(bone) {
  const saved = restRotations.get(bone)
  if (!saved) restRotations.set(bone, bone.quaternion.clone())
  else bone.quaternion.copy(saved)
}

// Points a bone (towards its child bone) in a direction given in the avatar's own
// frame (x = his left, y = up, z = forward). weight blends from the resting direction.
export function aimBone(rig, name, childName, target, weight = 1) {
  const bone = find(rig, name)
  const child = find(rig, childName)
  if (!bone || !child || !bone.parent) return

  resetToRest(bone)
  rig.root.getWorldQuaternion(qFrame)
  qFrameInv.copy(qFrame).invert()

  bone.updateWorldMatrix(true, false)
  child.updateWorldMatrix(true, false)
  bone.getWorldPosition(posA)
  child.getWorldPosition(posB)
  cur.subVectors(posB, posA).normalize().applyQuaternion(qFrameInv)

  tn.copy(target).normalize()
  goal.copy(cur).lerp(tn, weight).normalize()

  qDelta.setFromUnitVectors(cur, goal)
  qDelta.premultiply(qFrame).multiply(qFrameInv) // into world space
  bone.getWorldQuaternion(qBone)
  qBone.premultiply(qDelta)
  bone.parent.getWorldQuaternion(qParent).invert()
  bone.quaternion.copy(qParent.multiply(qBone))
}

// Rolls a bone around its own length (towards its child) by an angle in radians.
// Call it right after aimBone for the same bone.
export function twistBone(rig, name, childName, angle) {
  if (!angle) return
  const bone = find(rig, name)
  const child = find(rig, childName)
  if (!bone || !child || !bone.parent) return

  bone.updateWorldMatrix(true, false)
  child.updateWorldMatrix(true, false)
  bone.getWorldPosition(posA)
  child.getWorldPosition(posB)
  axis.subVectors(posB, posA).normalize()

  qDelta.setFromAxisAngle(axis, angle)
  bone.getWorldQuaternion(qBone)
  qBone.premultiply(qDelta)
  bone.parent.getWorldQuaternion(qParent).invert()
  bone.quaternion.copy(qParent.multiply(qBone))
}