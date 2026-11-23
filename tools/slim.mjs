import { NodeIO } from '@gltf-transform/core'

const io = new NodeIO()
const doc = await io.read('model_1.glb')   // apni original file ka naam

// Sirf blink wale morph targets rakho, baqi sab hata do
for (const mesh of doc.getRoot().listMeshes()) {
  let kept = 0
  for (const prim of mesh.listPrimitives()) {
    kept = 0
    for (const t of prim.listTargets()) {
      if (/^(eyeBlink(Left|Right)|mouthSmile(Left|Right)?|cheekSquint(Left|Right)|browInnerUp|browOuterUp(Left|Right)|eyeSquint(Left|Right))$/.test(t.getName())) kept++
      else { prim.removeTarget(t); t.dispose() }
    }
  }
  mesh.setWeights(new Array(kept).fill(0))
}

// Built-in animation hata do, hum khud code se animate karenge
doc.getRoot().listAnimations().forEach((a) => a.dispose())

await io.write('slim.glb', doc)
console.log('done')