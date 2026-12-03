import * as THREE from 'three';

/**
 * The drift track east of the hub: a closed Catmull-Rom loop with ordered
 * checkpoints and lap timing. Edit `POINTS` to reshape it (keep corners
 * gentle — radius ≥ ~14 — so the 16 m ribbon doesn't fold over itself).
 */
const POINTS: [number, number][] = [
  [200, -30], [200, -70], [222, -108], [270, -118], [303, -100], [335, -112], [378, -108], [398, -70],
  [378, -36], [340, -30], [318, 5], [345, 40], [388, 60], [392, 105], [345, 122], [290, 105],
  [250, 120], [212, 108], [198, 70], [200, 20],
];

export const TRACK = {
  width: 16,
  samples: 720,
  checkpoints: 8,
};

export type LapEvent =
  | { type: 'start' }
  | { type: 'lap'; time: number; best: number | null; record: boolean }
  | { type: 'invalid' }
  | { type: 'reverse-lap' };

const BEST_KEY = 'cv-drive:best-lap';

export class Track {
  /** Evenly spaced centre-line samples. */
  pts: THREE.Vector2[] = [];
  tangents: THREE.Vector2[] = [];
  length = 0;
  /** Sample index of each checkpoint; 0 = start/finish. */
  cps: number[] = [];

  // Lap state
  lapStart: number | null = null;
  next = 1;
  missed = false;
  lastLap: number | null = null;
  best: number | null = null;
  lastCp = 0;
  private rev = -1;
  private sides: number[] = [];
  private wrongWayTime = 0;

  constructor() {
    const curve = new THREE.CatmullRomCurve3(POINTS.map(([x, z]) => new THREE.Vector3(x, 0, z)), true, 'centripetal');
    this.length = curve.getLength();
    const n = TRACK.samples;
    for (let i = 0; i < n; i++) {
      const p = curve.getPointAt(i / n);
      const t = curve.getTangentAt(i / n);
      this.pts.push(new THREE.Vector2(p.x, p.z));
      this.tangents.push(new THREE.Vector2(t.x, t.z).normalize());
    }
    for (let k = 0; k < TRACK.checkpoints; k++) this.cps.push(Math.round((k / TRACK.checkpoints) * n));
    this.sides = this.cps.map(() => 0);
    try {
      const b = Number(localStorage.getItem(BEST_KEY));
      if (b > 0) this.best = b;
    } catch {
      /* ignore */
    }
  }

  /** Nearest sample index and distance to the centre line. */
  nearest(x: number, z: number): { i: number; d: number } {
    let best = 0;
    let bd = Infinity;
    // Coarse pass then refine — 720 samples is cheap enough to brute force at 1/8 stride.
    for (let i = 0; i < this.pts.length; i += 8) {
      const p = this.pts[i];
      const d = (p.x - x) ** 2 + (p.y - z) ** 2;
      if (d < bd) {
        bd = d;
        best = i;
      }
    }
    const n = this.pts.length;
    for (let j = -8; j <= 8; j++) {
      const i = (best + j + n) % n;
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

  /** Signed curvature-ish turn at sample i (positive = turning left/CCW seen from above). */
  turn(i: number) {
    const n = this.pts.length;
    const a = this.tangents[(i - 6 + n) % n];
    const b = this.tangents[(i + 6) % n];
    return a.x * b.y - a.y * b.x;
  }

  /** Give up on the lap in progress: the clock stops and the next start line crossing begins a fresh one. */
  abortLap() {
    this.lapStart = null;
    this.next = 1;
    this.missed = false;
  }

  /** Where to put the car when it resets on the track. */
  resetPose(): { x: number; z: number; heading: number } {
    const i = this.cps[this.lastCp];
    const p = this.pts[i];
    const t = this.tangents[i];
    return { x: p.x, z: p.y, heading: Math.atan2(t.x, t.y) };
  }

  /**
   * Call every physics step with the car position + time. Returns events
   * for the UI / achievements.
   */
  update(x: number, z: number, vx: number, vz: number, time: number, dt: number): LapEvent[] {
    const out: LapEvent[] = [];
    const halfW = TRACK.width / 2 + 3;
    this.cps.forEach((idx, k) => {
      const p = this.pts[idx];
      const t = this.tangents[idx];
      const dx = x - p.x;
      const dz = z - p.y;
      const along = dx * t.x + dz * t.y;
      const lateral = Math.abs(dx * -t.y + dz * t.x);
      const side = lateral > halfW || Math.abs(along) > 6 ? 0 : along < 0 ? -1 : 1;
      const prev = this.sides[k];
      this.sides[k] = side;
      if (prev === 0 || side === 0 || prev === side) return;
      if (side === 1) this.crossForward(k, time, out);
      else this.crossBackward(k, out);
    });

    // Wrong way: on the track and moving against the tangent for a while.
    const { i, d } = this.nearest(x, z);
    const t = this.tangents[i];
    const speed = Math.hypot(vx, vz);
    const against = d < TRACK.width / 2 + 2 && speed > 8 && (vx * t.x + vz * t.y) / speed < -0.5;
    this.wrongWayTime = against ? this.wrongWayTime + dt : 0;
    return out;
  }

  get wrongWay() {
    return this.wrongWayTime > 0.8;
  }

  private crossForward(k: number, time: number, out: LapEvent[]) {
    this.rev = -1;
    this.lastCp = k;
    if (k === 0) {
      if (this.lapStart !== null) {
        if (this.next === TRACK.checkpoints && !this.missed) {
          const lap = time - this.lapStart;
          const record = this.best === null || lap < this.best;
          if (record) {
            this.best = lap;
            try {
              localStorage.setItem(BEST_KEY, String(lap));
            } catch {
              /* ignore */
            }
          }
          this.lastLap = lap;
          out.push({ type: 'lap', time: lap, best: this.best, record });
        } else {
          out.push({ type: 'invalid' });
        }
      } else out.push({ type: 'start' });
      this.lapStart = time;
      this.next = 1;
      this.missed = false;
      return;
    }
    if (this.lapStart === null) return;
    if (k === this.next) this.next++;
    else if (k > this.next) this.missed = true;
  }

  private crossBackward(k: number, out: LapEvent[]) {
    // A reverse lap: cross start backwards, then 7, 6, … 1, then start again.
    if (k === 0) {
      if (this.rev === 0) out.push({ type: 'reverse-lap' });
      this.rev = TRACK.checkpoints - 1;
      // Driving backwards over the line voids the forward lap.
      this.lapStart = null;
      return;
    }
    if (this.rev === k) this.rev = k === 1 ? 0 : k - 1;
    else this.rev = -1;
  }

  currentTime(time: number) {
    return this.lapStart === null ? null : time - this.lapStart;
  }

  /* ---------- meshes ---------- */

  build(group: THREE.Group, addTyre: (x: number, z: number) => void) {
    const n = this.pts.length;
    const W = TRACK.width / 2;
    const ribbon = (inner: number, outer: number, y: number, color: (i: number) => THREE.Color | null) => {
      // Each segment gets its own four corners, so a block's colour is solid
      // instead of fading into its neighbour's (that read as a blur).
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
      for (let i = 0; i < n; i++) {
        const c = color(i);
        if (!c) continue;
        const a = pos.length / 3;
        pos.push(...edge(i), ...edge(i + 1));
        for (let v = 0; v < 4; v++) col.push(c.r, c.g, c.b);
        idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      g.setIndex(idx);
      g.computeVertexNormals();
      // Normals may face down depending on winding; ground is flat so force up.
      const nrm = g.getAttribute('normal');
      for (let i = 0; i < nrm.count; i++) nrm.setXYZ(i, 0, 1, 0);
      const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, side: THREE.DoubleSide }));
      m.receiveShadow = true;
      group.add(m);
    };

    const asphalt = new THREE.Color('#4b505c');
    const white = new THREE.Color('#f1ede2');
    const red = new THREE.Color('#e0463c');
    ribbon(-W, W, 0.03, () => asphalt);
    // White edge lines
    ribbon(-W, -W + 0.35, 0.04, () => white);
    ribbon(W - 0.35, W, 0.04, () => white);
    // Curbs on the inside of corners, red/white blocks.
    for (const sgn of [-1, 1]) {
      ribbon(sgn * W, sgn * (W + 1.4), 0.035, (i) => {
        const turn = this.turn(i);
        // Inside of a left turn is the left side (+normal side = sgn 1 here).
        if (Math.abs(turn) < 0.12 || Math.sign(turn) !== sgn) return null;
        return Math.floor(i / 2) % 2 ? red : white;
      });
    }
    // Start / finish checker line
    const s = this.pts[this.cps[0]];
    const st = this.tangents[this.cps[0]];
    const checker = document.createElement('canvas');
    checker.width = 256;
    checker.height = 32;
    const cg = checker.getContext('2d')!;
    for (let i = 0; i < 16; i++) for (let j = 0; j < 2; j++) {
      cg.fillStyle = (i + j) % 2 ? '#222' : '#fff';
      cg.fillRect(i * 16, j * 16, 16, 16);
    }
    const ctex = new THREE.CanvasTexture(checker);
    ctex.colorSpace = THREE.SRGBColorSpace;
    ctex.magFilter = THREE.NearestFilter; // hard square edges up close
    const line = new THREE.Mesh(new THREE.PlaneGeometry(TRACK.width, 2), new THREE.MeshStandardMaterial({ map: ctex, roughness: 0.9 }));
    line.rotation.order = 'YXZ';
    line.rotation.y = Math.atan2(st.x, st.y);
    line.rotation.x = -Math.PI / 2;
    line.position.set(s.x, 0.05, s.y);
    group.add(line);

    // Tyre walls on the outside of corners.
    let lastTyre = -99;
    for (let i = 0; i < n; i++) {
      const turn = this.turn(i);
      if (Math.abs(turn) < 0.16) continue;
      if (i - lastTyre < 2) continue;
      lastTyre = i;
      const t = this.tangents[i];
      const side = -Math.sign(turn);
      const off = W + 6;
      const p = this.pts[i];
      const x = p.x + -t.y * off * side;
      const z = p.y + t.x * off * side;
      // Don't put tyres where another part of the track runs close by.
      const near = this.nearest(x, z);
      if (near.d < W + 4) continue;
      addTyre(x, z);
    }
  }

  /** Checkpoint gate positions (centre + heading) for decor / minimap. */
  gate(k: number) {
    const i = this.cps[k];
    const p = this.pts[i];
    const t = this.tangents[i];
    return { x: p.x, z: p.y, heading: Math.atan2(t.x, t.y), nx: -t.y, nz: t.x };
  }
}
