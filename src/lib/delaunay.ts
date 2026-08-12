export interface Vec2 {
  x: number
  y: number
}

type Triangle = [Vec2, Vec2, Vec2]

function orientCCW(a: Vec2, b: Vec2, c: Vec2): Triangle {
  const cross = (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x)
  return cross < 0 ? [a, c, b] : [a, b, c]
}

function inCircumcircle(p: Vec2, a: Vec2, b: Vec2, c: Vec2): boolean {
  const adx = a.x - p.x
  const ady = a.y - p.y
  const bdx = b.x - p.x
  const bdy = b.y - p.y
  const cdx = c.x - p.x
  const cdy = c.y - p.y
  const abDet = adx * bdy - bdx * ady
  const bcDet = bdx * cdy - cdx * bdy
  const caDet = cdx * ady - adx * cdy
  const alift = adx * adx + ady * ady
  const blift = bdx * bdx + bdy * bdy
  const clift = cdx * cdx + cdy * cdy
  return alift * bcDet + blift * caDet + clift * abDet > 0
}

function sharesEdge(t: Triangle, a: Vec2, b: Vec2): boolean {
  return (
    (t[0] === a && t[1] === b) ||
    (t[1] === a && t[2] === b) ||
    (t[2] === a && t[0] === b) ||
    (t[0] === b && t[1] === a) ||
    (t[1] === b && t[2] === a) ||
    (t[2] === b && t[0] === a)
  )
}

export function delaunayTriangles(points: Vec2[]): Array<[number, number, number]> {
  const n = points.length
  if (n < 3) return []

  let minX = Infinity
  let minY = Infinity
  let maxX = -Infinity
  let maxY = -Infinity
  for (const p of points) {
    if (p.x < minX) minX = p.x
    if (p.x > maxX) maxX = p.x
    if (p.y < minY) minY = p.y
    if (p.y > maxY) maxY = p.y
  }
  const dx = maxX - minX || 1
  const dy = maxY - minY || 1
  const dmax = Math.max(dx, dy) * 20
  const midX = (minX + maxX) / 2
  const midY = (minY + maxY) / 2

  const p1: Vec2 = { x: midX - dmax, y: midY - dmax }
  const p2: Vec2 = { x: midX + dmax, y: midY - dmax }
  const p3: Vec2 = { x: midX, y: midY + dmax }
  const superVerts = new Set<Vec2>([p1, p2, p3])

  let triangles: Triangle[] = [[p1, p2, p3]]

  for (const p of points) {
    const bad: Triangle[] = []
    for (const t of triangles) {
      if (inCircumcircle(p, t[0], t[1], t[2])) bad.push(t)
    }
    const boundary: Array<[Vec2, Vec2]> = []
    for (const t of bad) {
      const edges: Array<[Vec2, Vec2]> = [
        [t[0], t[1]],
        [t[1], t[2]],
        [t[2], t[0]],
      ]
      for (const [a, b] of edges) {
        if (bad.some((o) => o !== t && sharesEdge(o, a, b))) continue
        boundary.push([a, b])
      }
    }
    triangles = triangles.filter((t) => !bad.includes(t))
    for (const [a, b] of boundary) triangles.push(orientCCW(a, b, p))
  }

  const out: Array<[number, number, number]> = []
  for (const t of triangles) {
    if (superVerts.has(t[0]) || superVerts.has(t[1]) || superVerts.has(t[2])) continue
    out.push([points.indexOf(t[0]), points.indexOf(t[1]), points.indexOf(t[2])])
  }
  return out
}

export function circumcenter(a: Vec2, b: Vec2, c: Vec2): Vec2 {
  const d = 2 * (a.x * (b.y - c.y) + b.x * (c.y - a.y) + c.x * (a.y - b.y))
  if (Math.abs(d) < 1e-9) {
    return { x: (a.x + b.x + c.x) / 3, y: (a.y + b.y + c.y) / 3 }
  }
  const ux =
    ((a.x * a.x + a.y * a.y) * (b.y - c.y) +
      (b.x * b.x + b.y * b.y) * (c.y - a.y) +
      (c.x * c.x + c.y * c.y) * (a.y - b.y)) /
    d
  const uy =
    ((a.x * a.x + a.y * a.y) * (c.x - b.x) +
      (b.x * b.x + b.y * b.y) * (a.x - c.x) +
      (c.x * c.x + c.y * c.y) * (b.x - a.x)) /
    d
  return { x: ux, y: uy }
}
