import * as THREE from 'three';

/**
 * A smooth centre line through control points (centripetal Catmull-Rom),
 * sampled at even spacing. Roads and race tracks build on it: nearest-point
 * lookups for physics, and flat ribbons for the asphalt, lines and curbs.
 */
export class Path {
  /** Evenly spaced centre-line samples (x, z). */
  pts: THREE.Vector2[] = [];
  tangents: THREE.Vector2[] = [];
  length = 0;
  /** Distance between two samples, in metres. */
  spacing = 1;

  constructor(
    points: [number, number][],
    public closed: boolean,
    samples?: number,
  ) {
    const curve = new THREE.CatmullRomCurve3(points.map(([x, z]) => new THREE.Vector3(x, 0, z)), closed, 'centripetal');
    this.length = curve.getLength();
    const n = samples ?? Math.round(this.length / 1.5);
    const div = closed ? n : n - 1;
    this.spacing = this.length / div;
    for (let i = 0; i < n; i++) {
      const p = curve.getPointAt(i / div);
      const t = curve.getTangentAt(i / div);
      this.pts.push(new THREE.Vector2(p.x, p.z));
      this.tangents.push(new THREE.Vector2(t.x, t.z).normalize());
    }
  }

  private wrap(i: number) {
    const n = this.pts.length;
    return this.closed ? ((i % n) + n) % n : Math.max(0, Math.min(n - 1, i));
  }

  /** Nearest sample index and distance to the centre line. */
  nearest(x: number, z: number): { i: number; d: number } {
    let best = 0;
    let bd = Infinity;
    // Coarse pass then refine; brute force at 1/8 stride is cheap enough.
    for (let i = 0; i < this.pts.length; i += 8) {
      const p = this.pts[i];
      const d = (p.x - x) ** 2 + (p.y - z) ** 2;
      if (d < bd) {
        bd = d;
        best = i;
      }
    }
    const from = best;
    for (let j = -8; j <= 8; j++) {
      const i = this.wrap(from + j);
      const p = this.pts[i];
      const d = (p.x - x) ** 2 + (p.y - z) ** 2;
      if (d < bd) {
        bd = d;
        best = i;
      }
    }
    return { i: best, d: Math.sqrt(bd) };
  }

  distance(x: number, z: number) {
    return this.nearest(x, z).d;
  }

  /** Signed turn around sample i (positive = turning left/CCW seen from above). */
  turn(i: number) {
    const k = Math.max(1, Math.round(9 / this.spacing));
    const a = this.tangents[this.wrap(i - k)];
    const b = this.tangents[this.wrap(i + k)];
    return a.x * b.y - a.y * b.x;
  }

  /** Point, tangent and left normal at arc length s. */
  at(s: number) {
    const i = this.wrap(Math.round(s / this.spacing));
    const p = this.pts[i];
    const t = this.tangents[i];
    return { i, x: p.x, z: p.y, tx: t.x, tz: t.y, nx: -t.y, nz: t.x, heading: Math.atan2(t.x, t.y) };
  }

  /**
   * A flat band between offsets `inner` and `outer` from the centre line.
   * `color(i)` picks each segment's colour, or null to leave a gap. Each
   * segment gets its own four corners, so a block's colour is solid instead
   * of fading into its neighbour's (that read as a blur).
   */
  ribbon(group: THREE.Group, inner: number, outer: number, y: number, color: (i: number) => THREE.Color | null) {
    // Same winding on both sides of the road: a back face is lit from below, so it goes black.
    if (inner > outer) [inner, outer] = [outer, inner];
    const n = this.pts.length;
    const pos: number[] = [];
    const col: number[] = [];
    const idx: number[] = [];
    const edge = (i: number) => {
      const p = this.pts[i % n];
      const t = this.tangents[i % n];
      const nx = -t.y;
      const nz = t.x;
      return [p.x + nx * inner, y, p.y + nz * inner, p.x + nx * outer, y, p.y + nz * outer];
    };
    const segs = this.closed ? n : n - 1;
    for (let i = 0; i < segs; i++) {
      const c = color(i);
      if (!c) continue;
      const a = pos.length / 3;
      pos.push(...edge(i), ...edge(i + 1));
      for (let v = 0; v < 4; v++) col.push(c.r, c.g, c.b);
      idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
    if (!idx.length) return;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.setIndex(idx);
    // The ground is flat: every normal points up.
    const nrm = new Float32Array(pos.length);
    for (let i = 1; i < nrm.length; i += 3) nrm[i] = 1;
    g.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, side: THREE.DoubleSide }));
    m.receiveShadow = true;
    group.add(m);
  }
}

/** Colours shared by roads and tracks. */
export const PAINT = {
  asphalt: new THREE.Color('#4b505c'),
  white: new THREE.Color('#f1ede2'),
  red: new THREE.Color('#e0463c'),
  blue: new THREE.Color('#2f7bf6'),
  yellow: new THREE.Color('#f5d76e'),
};

/**
 * Asphalt with white edge lines, a dashed centre line and red/white curbs on
 * the inside of corners. `skipEnds` metres at each end are left plain so the
 * road blends into whatever it joins. `paint(x, z)` false also leaves a
 * stretch plain, e.g. where the road runs onto a track.
 */
export function buildRoad(path: Path, group: THREE.Group, width: number, skipEnds = 8, paint?: (x: number, z: number) => boolean) {
  const W = width / 2;
  const n = path.pts.length;
  const skip = Math.round(skipEnds / path.spacing);
  const mid = (i: number) => i >= skip && i < n - 1 - skip && (!paint || paint(path.pts[i].x, path.pts[i].y));
  path.ribbon(group, -W, W, 0.03, () => PAINT.asphalt);
  path.ribbon(group, -W, -W + 0.3, 0.04, (i) => (mid(i) ? PAINT.white : null));
  path.ribbon(group, W - 0.3, W, 0.04, (i) => (mid(i) ? PAINT.white : null));
  const dash = Math.max(1, Math.round(2.5 / path.spacing));
  path.ribbon(group, -0.2, 0.2, 0.04, (i) => (mid(i) && Math.floor(i / dash) % 2 === 0 ? PAINT.yellow : null));
  for (const sgn of [-1, 1]) {
    path.ribbon(group, sgn * W, sgn * (W + 1.1), 0.035, (i) => {
      const turn = path.turn(i);
      if (!mid(i) || Math.abs(turn) < 0.2 || Math.sign(turn) !== sgn) return null;
      return Math.floor(i / 2) % 2 ? PAINT.red : PAINT.white;
    });
  }
}
