// La 3D n'est proposée que si le navigateur sait faire du WebGL ; sinon la fiche garde son illustration.
let cached
export function hasWebGL() {
  if (cached !== undefined) return cached
  try {
    const c = document.createElement('canvas')
    cached = !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')))
  } catch {
    cached = false
  }
  return cached
}
