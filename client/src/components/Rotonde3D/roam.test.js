import { describe, it, expect } from 'vitest'
import { stepPlayer, clampToHall, HALL } from './roam.js'

const dist = (p) => Math.hypot(p.x, p.z)

describe('promenade libre dans la rotonde', () => {
  it('avance dans la direction du regard', () => {
    const p = stepPlayer({ x: 0, z: 6 }, 0, { forward: 1 }, 1)
    expect(p.z).toBeLessThan(6) // yaw 0 = on regarde vers -z (le centre)
    expect(Math.abs(p.x)).toBeLessThan(1e-9)
  })

  it('se décale sur le côté', () => {
    const p = stepPlayer({ x: 0, z: 6 }, 0, { strafe: 1 }, 1)
    expect(p.x).toBeGreaterThan(0)
  })

  it('ne sort pas de la colonnade et ne traverse pas le socle central', () => {
    expect(dist(clampToHall({ x: 0, z: 30 }))).toBeCloseTo(HALL.outer, 5)
    expect(dist(clampToHall({ x: .1, z: .1 }))).toBeCloseTo(HALL.inner, 5)
    expect(clampToHall({ x: 0, z: 0 })).toEqual({ x: 0, z: HALL.inner })
    const inside = { x: 3, z: 3 }
    expect(clampToHall(inside)).toEqual(inside)
  })

  it('reste immobile sans commande', () => {
    expect(stepPlayer({ x: 1, z: 5 }, 1.2, {}, 1)).toEqual({ x: 1, z: 5 })
  })
})
