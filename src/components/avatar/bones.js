import * as THREE from 'three'

// Model ke bones aur blink wali meshes ek jagah jama karta hai.
export function collectRig(model) {
  const bones = {}
  const morphMeshes = []

  model.traverse((o) => {
    if (o.isBone) bones[o.name] = { node: o, rest: o.quaternion.clone() }
    if (o.isMesh) {
      o.frustumCulled = false
      if (o.morphTargetDictionary) morphMeshes.push(o)
    }
  })

  return {bones, morphMeshes, root: model }
}

const _e = new THREE.Euler()
const _q = new THREE.Quaternion()

// Bone ko uske original rotation ke upar x, y, z radians se ghumata hai.
export function turnBone(rig, name, x = 0, y = 0, z = 0) {
  const b = rig.bones[name]
  if (!b) return
  _q.setFromEuler(_e.set(x, y, z))
  b.node.quaternion.copy(b.rest).multiply(_q)
}

// Kisi bhi face expression ko naam se set karta hai (0 se 1 tak).
export function setMorph(rig, name, value) {
  rig.morphMeshes.forEach((m) => {
    const i = m.morphTargetDictionary[name]
    if (i !== undefined) m.morphTargetInfluences[i] = value
  })
}

// Brings the arms down using the avatar's own directions, so it also works
// when the avatar is turned (sitting, waving, floating).
export function lowerArms(model, rig) {
  const frame = model.parent
  if (frame) frame.updateWorldMatrix(true, false)
  model.updateMatrixWorld(true)

  // Orientation of the avatar group; everything below is done in that frame
  const G = new THREE.Quaternion()
  if (frame) frame.getWorldQuaternion(G)
  const Ginv = G.clone().invert()

  const parentQ = new THREE.Quaternion()
  const p0 = new THREE.Vector3()
  const p1 = new THREE.Vector3()

  const swing = (name, childName, tilt, forward) => {
    const b = rig.bones[name]
    const c = rig.bones[childName]
    if (!b || !c) return

    b.node.getWorldPosition(p0)
    c.node.getWorldPosition(p1)
    const dir = p1.sub(p0).normalize().applyQuaternion(Ginv)
    const side = Math.sign(dir.x) || 1

    const target = new THREE.Vector3(
      side * Math.sin(tilt),
      -Math.cos(tilt),
      forward
    ).normalize()

    const delta = new THREE.Quaternion().setFromUnitVectors(dir, target)
    b.node.parent.getWorldQuaternion(parentQ)
    parentQ.premultiply(Ginv) // parent orientation in the avatar frame
    const local = parentQ.clone().invert().multiply(delta).multiply(parentQ)

    b.rest.premultiply(local)
    b.node.quaternion.copy(b.rest)
    model.updateMatrixWorld(true)
  }

  // Shoulders slightly down and forward, arms close to the body, elbows relaxed
  swing('LeftShoulder', 'LeftArm', 1.32, 0.22)
  swing('RightShoulder', 'RightArm', 1.32, 0.22)
  swing('LeftArm', 'LeftForeArm', 0.14, 0.16)
  swing('RightArm', 'RightForeArm', 0.14, 0.16)
  swing('LeftForeArm', 'LeftHand', 0.3, 0.55)
  swing('RightForeArm', 'RightHand', 0.3, 0.55)
}

const _qw = new THREE.Quaternion()
const _pq = new THREE.Quaternion()

const _g = new THREE.Quaternion()
const _gi = new THREE.Quaternion()

// Rotates a bone slightly using the avatar's own axes:
// x = forward/back, y = left/right turn, z = side tilt.
// Use each bone only once per frame.
export function nudgeBone(rig, name, x = 0, y = 0, z = 0, order = 'XYZ') {
  const b = rig.bones[name]
  if (!b) return

  b.node.parent.updateWorldMatrix(true, false)
  b.node.parent.getWorldQuaternion(_pq)

  // The avatar may be turned (sitting or walking), so rotate in its own frame
  const frame = rig.root.parent
  if (frame) {
    frame.updateWorldMatrix(true, false)
    frame.getWorldQuaternion(_g)
  } else {
    _g.identity()
  }
  _gi.copy(_g).invert()

  _qw.setFromEuler(_e.set(x, y, z, order))
  _qw.premultiply(_g).multiply(_gi)

  const local = _pq.clone().invert().multiply(_qw).multiply(_pq)
  b.node.quaternion.copy(local.multiply(b.rest))
}