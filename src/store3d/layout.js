// Metres on the X/Z floor plane. The entrance faces north (-Z).
export const racks = [
  { id: 'whey', x: 0, z: -4.15, width: 2.92, angle: 0, count: 8 },
  { id: 'mass', x: -2.89, z: -4.15, width: 2.64, angle: 0, count: 7 },
  { id: 'performance', x: 2.89, z: -4.15, width: 2.64, angle: 0, count: 8 },
  { id: 'recovery', x: -4.15, z: -2, width: 3.25, angle: Math.PI / 2, count: 10 },
  { id: 'accessories', x: 4.15, z: -2, width: 3.25, angle: -Math.PI / 2, count: 9 },
  { id: 'bars', x: -4.15, z: 1.98, width: 2.42, angle: Math.PI / 2, count: 6 },
]

export const fixtures = {
  display: { x: 0, z: 0, width: 2.22, depth: 1.44 },
  counter: { x: 3.19, z: .66, width: .94, depth: 2.25 },
  trolley: { x: -2.55, z: .12, width: .71, depth: 1.09 },
}

export const entrance = { x: 0, z: 3.96, yaw: 0, pitch: -.055 }
export const stops = {
  entrance,
  checkout: { x: 1.95, z: .66, yaw: -Math.PI / 2, pitch: -.24 },
}
for (const rack of racks) {
  stops[rack.id] = {
    x: rack.x + Math.sin(rack.angle) * 3.09,
    z: rack.z + Math.cos(rack.angle) * 3.09,
    yaw: rack.angle, pitch: -.04,
  }
}

// Camera radius is included in each rectangle. Racks sit flush against the walls.
const obstacles = [
  ...Object.values(fixtures),
  ...racks.map(r => ({ x: r.x, z: r.z, width: r.angle ? .7 : r.width, depth: r.angle ? r.width : .7 })),
].map(({x, z, width, depth}) => ({
  left: x - width/2 - .24, right: x + width/2 + .24,
  near: z - depth/2 - .24, far: z + depth/2 + .24,
}))

export function walkable({ x, z }) {
  return Math.abs(x) < 4.21 && z < 4.4 && z > -4.2 &&
    !obstacles.some(r => x > r.left && x < r.right && z > r.near && z < r.far)
}

export const distance = (a,b) => Math.hypot(a.x - b.x, a.z - b.z)
export const atCounter = p => Math.abs(p.x - 3.19) < 1.22 && Math.abs(p.z - .66) < 1.26

// Connect visible corners and choose the shortest clear path for a quick visit.
const corners = obstacles.flatMap(r => [r.left - .03, r.right + .03].flatMap(x =>
  [r.near - .03, r.far + .03].map(z => ({x, z})))).filter(walkable)

function visible(a, b) {
  const dx = b.x - a.x || 1e-9, dz = b.z - a.z || 1e-9
  return !obstacles.some(r => {
    const x1 = (r.left - a.x) / dx, x2 = (r.right - a.x) / dx
    const z1 = (r.near - a.z) / dz, z2 = (r.far - a.z) / dz
    return Math.max(0, Math.min(x1,x2), Math.min(z1,z2)) < Math.min(1, Math.max(x1,x2), Math.max(z1,z2))
  })
}

export function route(start, end) {
  const nodes = [start, end, ...corners]
  const distances = nodes.map(() => Infinity)
  const paths = nodes.map(() => [])
  const unvisited = new Set(nodes.keys())
  distances[0] = 0
  while (unvisited.size) {
    const i = [...unvisited].reduce((a, b) => distances[a] < distances[b] ? a : b)
    if (i === 1 || !Number.isFinite(distances[i])) break
    unvisited.delete(i)
    for (const j of unvisited) {
      const cost = distances[i] + distance(nodes[i], nodes[j])
      if (cost < distances[j] && visible(nodes[i], nodes[j])) {
        distances[j] = cost
        paths[j] = [...paths[i], nodes[j]]
      }
    }
  }
  return paths[1]
}
