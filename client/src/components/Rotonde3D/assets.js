// Modèles et ciel du musée : fichiers CC0 de Poly Haven, hébergés sur notre serveur (client/public/3d/).
import { Box3, EquirectangularReflectionMapping, PMREMGenerator, Vector3 } from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { HDRLoader } from 'three/examples/jsm/loaders/HDRLoader.js'

export const ASSETS = {
  sky: '3d/sky/qwantani_sunset_puresky_1k.hdr',
  bust: '3d/marble_bust_01/marble_bust_01_1k.gltf',
  frame: '3d/fancy_picture_frame_01/fancy_picture_frame_01_1k.gltf',
  chandelier: '3d/Chandelier_01/Chandelier_01_1k.gltf',
}

const gltf = new GLTFLoader()
const cache = new Map()
const once = (key, make) => { if (!cache.has(key)) cache.set(key, make().catch((e) => { cache.delete(key); throw e })); return cache.get(key) }

/** Le ciel HDRI : fond de scène + éclairage/reflets (carte d'environnement préfiltrée). */
export function loadSky(renderer) {
  return once('sky', () => new HDRLoader().loadAsync(ASSETS.sky)).then((tex) => {
    tex.mapping = EquirectangularReflectionMapping
    const pmrem = new PMREMGenerator(renderer)
    const env = pmrem.fromEquirectangular(tex).texture
    pmrem.dispose()
    return { background: tex, env }
  })
}

/** Un modèle glTF (scène clonée à chaque appel : plusieurs exemplaires possibles). */
export async function loadModel(name) {
  const g = await once(name, () => gltf.loadAsync(ASSETS[name]))
  const scene = g.scene.clone(true)
  scene.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true } })
  return scene
}

/** Met un objet à la hauteur voulue (en mètres) et pose sa base à y = 0. */
export function fitHeight(obj, height) {
  const box = new Box3().setFromObject(obj)
  const size = box.getSize(new Vector3())
  const s = height / (size.y || 1)
  obj.scale.multiplyScalar(s)
  const box2 = new Box3().setFromObject(obj)
  const c = box2.getCenter(new Vector3())
  obj.position.x -= c.x
  obj.position.z -= c.z
  obj.position.y -= box2.min.y
  return obj
}
