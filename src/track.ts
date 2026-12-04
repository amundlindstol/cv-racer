import * as THREE from 'three';
import { PAINT, Path } from './path';

export interface TrackConfig {
  /** Control points of the closed centre line; the first one is the start/finish line. */
  points: [number, number][];
  width: number;
  samples: number;
  checkpoints: number;
  /** localStorage key for the best lap. */
  bestKey: string;
  /** Colour of the curb blocks that alternate with white. */
  curb: THREE.Color;
  /** Turn needed for a curb (the tighter drift track sets a higher bar). */
  curbTurn: number;
}

/**
 * The racing track east of the hub. Edit `points` to reshape it (keep corners
 * gentle, radius ≥ ~14, so the 16 m ribbon doesn't fold over itself).
 */
export const RACE_TRACK: TrackConfig = {
  points: [
    [200, -30], [200, -70], [222, -108], [270, -118], [303, -100], [335, -112], [378, -108], [398, -70],
    [378, -36], [340, -30], [318, 5], [345, 40], [388, 60], [392, 105], [345, 122], [290, 105],
    [250, 120], [212, 108], [198, 70], [200, 20],
  ],
  width: 16,
  samples: 720,
  checkpoints: 8,
  bestKey: 'cv-drive:best-lap',
  curb: PAINT.red,
  curbTurn: 0.12,
};

/** Straights and arcs, turtle style: heading 0 = +x, a right turn bends towards +z. */
function turtle(x: number, z: number, cmds: (['S', number] | ['R' | 'L', number, number])[]) {
  let h = 0;
  const out: [number, number][] = [[x, z]];
  for (const c of cmds) {
    if (c[0] === 'S') {
      const n = Math.max(1, Math.round(c[1] / 8));
      for (let i = 0; i < n; i++) {
        x += (Math.cos(h) * c[1]) / n;
        z += (Math.sin(h) * c[1]) / n;
        out.push([x, z]);
      }
    } else {
      const s = c[0] === 'R' ? 1 : -1;
      const a = (c[1] * Math.PI) / 180;
      const r = c[2];
      const n = Math.max(2, Math.round((a * r) / 6));
      const cx = x - Math.sin(h) * r * s;
      const cz = z + Math.cos(h) * r * s;
      for (let i = 0; i < n; i++) {
        h += (s * a) / n;
        x = cx + Math.sin(h) * r * s;
        z = cz - Math.cos(h) * r * s;
        out.push([x, z]);
      }
    }
  }
  out.pop(); // back where it started: the loop closes itself
  return out;
}

const driftLoop = turtle(190, 180, [
  ['S', 50], ['R', 60, 16], ['L', 120, 12], ['R', 150, 14], ['S', 20], ['R', 90, 14], ['L', 180, 12],
  ['S', 30], ['R', 180, 14], ['S', 126.8], ['R', 90, 14], ['S', 73], ['R', 90, 14],
]);

/** The drift track south of the racing track: short, tight and twisty. Starts on the top straight. */
export const DRIFT_TRACK: TrackConfig = {
  points: [...driftLoop.slice(5), ...driftLoop.slice(0, 5)],
  width: 12,
  samples: 400,
  checkpoints: 6,
  bestKey: 'cv-drive:best-drift-lap',
  curb: PAINT.blue,
  curbTurn: 0.2,
};

export type LapEvent =
  | { type: 'start' }
  | { type: 'lap'; time: number; best: number | null; record: boolean }
  | { type: 'invalid' }
  | { type: 'reverse-lap' };

export class Track extends Path {
  width: number;
  checkpoints: number;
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

  constructor(public cfg: TrackConfig = RACE_TRACK) {
    super(cfg.points, true, cfg.samples);
    this.width = cfg.width;
    this.checkpoints = cfg.checkpoints;
    const n = this.pts.length;
    for (let k = 0; k < cfg.checkpoints; k++) this.cps.push(Math.round((k / cfg.checkpoints) * n));
    this.sides = this.cps.map(() => 0);
    try {
      const b = Number(localStorage.getItem(cfg.bestKey));
      if (b > 0) this.best = b;
    } catch {
      /* ignore */
    }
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
    const halfW = this.width / 2 + 3;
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
    const against = d < this.width / 2 + 2 && speed > 8 && (vx * t.x + vz * t.y) / speed < -0.5;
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
        if (this.next === this.checkpoints && !this.missed) {
          const lap = time - this.lapStart;
          const record = this.best === null || lap < this.best;
          if (record) {
            this.best = lap;
            try {
              localStorage.setItem(this.cfg.bestKey, String(lap));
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
      this.rev = this.checkpoints - 1;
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
    const W = this.width / 2;
    const ribbon = this.ribbon.bind(this, group);
    ribbon(-W, W, 0.03, () => PAINT.asphalt);
    // White edge lines
    ribbon(-W, -W + 0.35, 0.04, () => PAINT.white);
    ribbon(W - 0.35, W, 0.04, () => PAINT.white);
    // Curbs on the inside of corners, coloured/white blocks.
    for (const sgn of [-1, 1]) {
      ribbon(sgn * W, sgn * (W + 1.4), 0.035, (i) => {
        const turn = this.turn(i);
        // Inside of a left turn is the left side (+normal side = sgn 1 here).
        if (Math.abs(turn) < this.cfg.curbTurn || Math.sign(turn) !== sgn) return null;
        return Math.floor(i / 2) % 2 ? this.cfg.curb : PAINT.white;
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
    const line = new THREE.Mesh(new THREE.PlaneGeometry(this.width, 2), new THREE.MeshStandardMaterial({ map: ctex, roughness: 0.9 }));
    line.rotation.order = 'YXZ';
    line.rotation.y = Math.atan2(st.x, st.y);
    line.rotation.x = -Math.PI / 2;
    line.position.set(s.x, 0.05, s.y);
    group.add(line);

    // Tyre walls on the outside of corners.
    let lastTyre = -99;
    for (let i = 0; i < n; i++) {
      const turn = this.turn(i);
      if (Math.abs(turn) < this.cfg.curbTurn + 0.04) continue;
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
