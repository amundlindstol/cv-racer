import * as THREE from 'three';
import { model, type ModelKey } from './assets';
import type { Project } from './data/projects';

/* ------------------------------------------------------------------ */
/* Layout                                                              */
/* ------------------------------------------------------------------ */

export const WORLD = {
  half: 160, // ground texture covers -half..half
  ringR: 60, // ring road radius
  roadW: 11,
  plazaR: 24, // central drift plaza
  bound: 136, // car can't leave this radius
  zoneR: 6, // radius that triggers a project
};

export interface ZoneSpot {
  x: number;
  z: number;
  project: Project;
  index: number;
}

export interface Segment {
  ax: number;
  az: number;
  bx: number;
  bz: number;
}

/** Piecewise-linear height profile along a ramp: [u, h] pairs. */
export interface Ramp {
  x: number;
  z: number;
  angle: number; // direction of travel: (sin a, cos a)
  width: number;
  profile: [number, number][];
}

export interface CircleCollider {
  kind: 'circle';
  x: number;
  z: number;
  r: number;
  h: number;
}

export interface BoxCollider {
  kind: 'box';
  x: number;
  z: number;
  hw: number; // half extent along local x
  hd: number; // half extent along local z
  rot: number;
  h: number;
}

export type Collider = CircleCollider | BoxCollider;

/** A light object the car can knock around (cones, boxes, tyres). */
export interface Prop {
  obj: THREE.Object3D;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  spin: THREE.Vector3;
  r: number;
  h: number;
  mass: number;
  awake: boolean;
  home: [number, number];
}

function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function distToSegment(x: number, z: number, s: Segment) {
  const dx = s.bx - s.ax;
  const dz = s.bz - s.az;
  const t = Math.max(0, Math.min(1, ((x - s.ax) * dx + (z - s.az) * dz) / (dx * dx + dz * dz)));
  return Math.hypot(x - (s.ax + dx * t), z - (s.az + dz * t));
}

/* ------------------------------------------------------------------ */
/* World                                                               */
/* ------------------------------------------------------------------ */

export class World {
  group = new THREE.Group();
  zones: ZoneSpot[] = [];
  spokes: Segment[] = [];
  ramps: Ramp[] = [];
  colliders: Collider[] = [];
  props: Prop[] = [];
  spawn = { x: 0, z: -12, heading: Math.PI };
  private rand = rng(7);

  constructor(projects: Project[]) {
    this.layout(projects);
    this.buildGround();
    this.buildRamps();
    this.buildDecor();
    this.buildClutter();
  }

  /* ---------- layout ---------- */

  private layout(projects: Project[]) {
    const n = projects.length;
    const { ringR, plazaR } = WORLD;
    projects.forEach((project, i) => {
      const a = -Math.PI / 2 + (i / n) * Math.PI * 2 + 0.35;
      const inner = i % 2 === 1;
      const r = inner ? ringR - 20 : ringR + 22;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;
      this.zones.push({ x, z, project, index: i });
      // Road from plaza through inner zones to the ring, or spur from ring out to outer zones.
      if (inner) {
        this.spokes.push({ ax: Math.cos(a) * (plazaR - 2), az: Math.sin(a) * (plazaR - 2), bx: Math.cos(a) * ringR, bz: Math.sin(a) * ringR });
      } else {
        this.spokes.push({ ax: Math.cos(a) * ringR, az: Math.sin(a) * ringR, bx: x, bz: z });
      }
    });
    // One straight from the plaza heading "up" to the ring so the start feels like a launch.
    this.spokes.push({ ax: 0, az: -plazaR + 2, bx: 0, bz: -ringR });

    // Ramps on the ring road, midway between zones, facing counter‑clockwise.
    const types = ['kicker', 'table', 'gap'] as const;
    for (let i = 0; i < n; i++) {
      const phi = -Math.PI / 2 + ((i + 0.5) / n) * Math.PI * 2 + 0.35;
      const type = types[i % types.length];
      const angle = -phi; // tangent (−sinφ, cosφ) = (sin a, cos a)
      const dir = [Math.sin(angle), Math.cos(angle)];
      const cx = Math.cos(phi) * ringR;
      const cz = Math.sin(phi) * ringR;
      const add = (offset: number, profile: [number, number][], width = 9) => {
        const len = profile[profile.length - 1][0];
        this.ramps.push({ x: cx + dir[0] * (offset - len / 2), z: cz + dir[1] * (offset - len / 2), angle, width, profile });
      };
      if (type === 'kicker') add(0, [[0, 0], [7, 1.8]]);
      if (type === 'table') add(0, [[0, 0], [6, 1.6], [10, 1.6], [17, 0]]);
      if (type === 'gap') {
        add(-7, [[0, 0], [6, 1.9]]);
        add(9, [[0, 1.7], [9, 0]]);
      }
    }
    // A big launch ramp in the open field, plus one on the start straight.
    this.ramps.push({ x: 0, z: -40, angle: Math.PI, width: 10, profile: [[0, 0], [8, 2.4]] });
  }

  /* ---------- height & collisions ---------- */

  heightAt(x: number, z: number): number {
    let h = 0;
    for (const r of this.ramps) {
      const dx = x - r.x;
      const dz = z - r.z;
      const s = Math.sin(r.angle);
      const c = Math.cos(r.angle);
      const u = dx * s + dz * c;
      const w = dx * c - dz * s;
      const p = r.profile;
      if (u < 0 || u > p[p.length - 1][0] || Math.abs(w) > r.width / 2) continue;
      for (let i = 1; i < p.length; i++) {
        if (u <= p[i][0]) {
          const t = (u - p[i - 1][0]) / (p[i][0] - p[i - 1][0] || 1);
          h = Math.max(h, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * t);
          break;
        }
      }
    }
    return h;
  }

  /** Distance to the nearest road centre line (ring, spokes). */
  roadDistance(x: number, z: number) {
    let d = Math.abs(Math.hypot(x, z) - WORLD.ringR);
    for (const s of this.spokes) d = Math.min(d, distToSegment(x, z, s));
    return d;
  }

  private isFree(x: number, z: number, r: number, roadClear = WORLD.roadW / 2 + 1.5) {
    const d = Math.hypot(x, z);
    if (d < WORLD.plazaR + 3 + r) return false;
    if (this.roadDistance(x, z) < roadClear + r) return false;
    for (const zn of this.zones) if (Math.hypot(x - zn.x, z - zn.z) < 12 + r) return false;
    for (const rp of this.ramps) {
      const len = rp.profile[rp.profile.length - 1][0];
      const mx = rp.x + Math.sin(rp.angle) * len / 2;
      const mz = rp.z + Math.cos(rp.angle) * len / 2;
      if (Math.hypot(x - mx, z - mz) < len / 2 + 6 + r) return false;
    }
    for (const c of this.colliders) {
      const cr = c.kind === 'circle' ? c.r : Math.max(c.hw, c.hd);
      if (Math.hypot(x - c.x, z - c.z) < cr + r + 0.5) return false;
    }
    return true;
  }

  /* ---------- ground ---------- */

  private buildGround() {
    const S = matchMedia('(pointer: coarse)').matches ? 2048 : 4096;
    const { half, ringR, roadW, plazaR } = WORLD;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = S;
    const g = canvas.getContext('2d')!;
    const k = S / (half * 2);
    const P = (v: number) => (v + half) * k;

    // Grass with a bit of speckle so speed reads well.
    g.fillStyle = '#86c45a';
    g.fillRect(0, 0, S, S);
    for (let i = 0; i < (S / 2048) ** 2 * 26000; i++) {
      const l = this.rand();
      g.fillStyle = l < 0.5 ? 'rgba(70,140,60,0.35)' : 'rgba(170,215,110,0.35)';
      const s = (2 + this.rand() * 5) * (S / 2048);
      g.fillRect(this.rand() * S, this.rand() * S, s, s);
    }
    // Darker mown stripes
    g.fillStyle = 'rgba(60,120,50,0.08)';
    for (let x = 0; x < S; x += 64 * (S / 2048)) g.fillRect(x, 0, 32 * (S / 2048), S);

    const stroke = (w: number, style: string, dash: number[] = []) => {
      g.lineWidth = w * k;
      g.strokeStyle = style;
      g.setLineDash(dash.map((d) => d * k));
      g.lineCap = dash.length ? 'butt' : 'round';
      g.beginPath();
      g.arc(P(0), P(0), ringR * k, 0, Math.PI * 2);
      for (const s of this.spokes) {
        g.moveTo(P(s.ax), P(s.az));
        g.lineTo(P(s.bx), P(s.bz));
      }
      g.stroke();
    };
    stroke(roadW + 2.4, '#f1ede2');
    stroke(roadW + 2.4, '#e0463c', [2.4, 2.4]); // red/white curbs
    stroke(roadW, '#4b505c');
    stroke(0.45, '#f5d76e', [3, 3]);

    // Central plaza: asphalt with drift circles.
    g.setLineDash([]);
    g.fillStyle = '#f1ede2';
    g.beginPath();
    g.arc(P(0), P(0), (plazaR + 1.2) * k, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#545a66';
    g.beginPath();
    g.arc(P(0), P(0), plazaR * k, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = 'rgba(255,255,255,0.55)';
    g.lineWidth = 0.35 * k;
    for (const r of [8, 16]) {
      g.beginPath();
      g.arc(P(0), P(0), r * k, 0, Math.PI * 2);
      g.stroke();
    }
    // Start grid
    for (let i = -2; i <= 2; i++) {
      for (let j = 0; j < 2; j++) {
        g.fillStyle = (i + j) % 2 === 0 ? '#ffffff' : '#222222';
        g.fillRect(P(i * 1.2 - 0.6), P(-plazaR + 1 + j * 1.2), 1.2 * k, 1.2 * k);
      }
    }

    // Zone plazas
    for (const zn of this.zones) {
      g.fillStyle = '#e9dcc0';
      g.beginPath();
      g.arc(P(zn.x), P(zn.z), 10 * k, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#d6c6a3';
      g.beginPath();
      g.arc(P(zn.x), P(zn.z), 8.5 * k, 0, Math.PI * 2);
      g.fill();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(half * 2, half * 2),
      new THREE.MeshStandardMaterial({ map: tex, roughness: 1 }),
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    this.group.add(ground);

    const outer = new THREE.Mesh(
      new THREE.PlaneGeometry(2000, 2000),
      new THREE.MeshStandardMaterial({ color: '#7fbb55', roughness: 1 }),
    );
    outer.rotation.x = -Math.PI / 2;
    outer.position.y = -0.05;
    outer.receiveShadow = true;
    this.group.add(outer);
    this.groundCanvas = canvas;
  }

  groundCanvas?: HTMLCanvasElement;

  /* ---------- ramps ---------- */

  private buildRamps() {
    const side = new THREE.MeshStandardMaterial({ color: '#f08a24', roughness: 0.7, flatShading: true });
    const top = new THREE.MeshStandardMaterial({ color: '#e8e4da', roughness: 0.8, flatShading: true });
    for (const r of this.ramps) {
      const shape = new THREE.Shape();
      const p = r.profile;
      shape.moveTo(p[0][0], 0);
      for (const [u, h] of p) shape.lineTo(u, h);
      shape.lineTo(p[p.length - 1][0], 0);
      shape.closePath();
      const geo = new THREE.ExtrudeGeometry(shape, { depth: r.width, bevelEnabled: false });
      geo.translate(0, 0, -r.width / 2);
      const mesh = new THREE.Mesh(geo, [side, top]);
      mesh.position.set(r.x, 0, r.z);
      mesh.rotation.y = r.angle - Math.PI / 2;
      mesh.castShadow = mesh.receiveShadow = true;
      this.group.add(mesh);

      // Chevrons on the climbing face so ramps read from above.
      const len = p[p.length - 1][0];
      const chevMat = new THREE.MeshBasicMaterial({ color: '#f08a24' });
      for (let u = 1; u < len - 0.5; u += 2) {
        const h = this.heightAt(r.x + Math.sin(r.angle) * u, r.z + Math.cos(r.angle) * u);
        if (h < 0.2) continue;
        const bar = new THREE.Mesh(new THREE.PlaneGeometry(r.width * 0.7, 0.5), chevMat);
        bar.position.set(r.x + Math.sin(r.angle) * u, h + 0.03, r.z + Math.cos(r.angle) * u);
        bar.rotation.order = 'YXZ';
        bar.rotation.y = r.angle;
        bar.rotation.x = -Math.PI / 2;
        this.group.add(bar);
      }
    }
  }

  /* ---------- decor & clutter ---------- */

  private place(key: ModelKey, x: number, z: number, opts: { size?: number; height?: number; rot?: number; y?: number } = {}) {
    const m = model(key, opts);
    m.position.set(x, opts.y ?? 0, z);
    m.rotation.y = opts.rot ?? this.rand() * Math.PI * 2;
    this.group.add(m);
    return m;
  }

  private solid(key: ModelKey, x: number, z: number, opts: { size?: number; height?: number; rot?: number } = {}, collider: 'circle' | 'box' = 'circle') {
    const m = this.place(key, x, z, opts);
    const s = m.userData.size as THREE.Vector3 | undefined;
    if (!s) return m;
    if (collider === 'circle') {
      this.colliders.push({ kind: 'circle', x, z, r: Math.max(0.6, Math.min(s.x, s.z) * 0.32), h: s.y });
    } else {
      this.colliders.push({ kind: 'box', x, z, hw: s.x / 2, hd: s.z / 2, rot: m.rotation.y, h: s.y });
    }
    return m;
  }

  private prop(key: ModelKey, x: number, z: number, opts: { size?: number; height?: number }, mass: number) {
    const m = this.place(key, x, z, opts);
    const s = m.userData.size as THREE.Vector3 | undefined;
    const r = s ? Math.max(s.x, s.z) / 2 : 0.4;
    this.props.push({
      obj: m, x, y: 0, z, vx: 0, vy: 0, vz: 0, spin: new THREE.Vector3(), r, h: s ? s.y : 1, mass, awake: false, home: [x, z],
    });
  }

  private buildDecor() {
    const { plazaR, ringR } = WORLD;
    // Start gate over the start straight
    this.place('toy/gate-finish', 0, -plazaR - 1, { size: 13, rot: 0 });
    this.colliders.push({ kind: 'circle', x: -6.2, z: -plazaR - 1, r: 0.6, h: 8 });
    this.colliders.push({ kind: 'circle', x: 6.2, z: -plazaR - 1, r: 0.6, h: 8 });

    // Grandstands and pits along the start straight
    for (let i = 0; i < 3; i++) {
      this.solid('racing/grandStandCovered', -15, -30 - i * 7.5, { size: 7.5, rot: Math.PI / 2 }, 'box');
    }
    this.solid('racing/pitsGarage', 15, -32, { size: 7, rot: -Math.PI / 2 }, 'box');
    this.solid('racing/pitsGarage', 15, -39, { size: 7, rot: -Math.PI / 2 }, 'box');
    this.solid('racing/bannerTowerRed', -9, -48, { height: 7, rot: 0 });
    this.solid('racing/bannerTowerGreen', 9, -48, { height: 7, rot: 0 });

    // Plaza light posts
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.25;
      const x = Math.cos(a) * (plazaR + 3);
      const z = Math.sin(a) * (plazaR + 3);
      if (this.roadDistance(x, z) < WORLD.roadW / 2 + 1) continue;
      this.solid('racing/lightPostModern', x, z, { height: 6, rot: -a });
    }

    // Each zone gets a parked car and some barriers.
    const parked: ModelKey[] = ['car/taxi', 'car/police', 'car/van', 'car/ambulance', 'car/firetruck', 'car/suv', 'car/delivery', 'car/garbage-truck', 'car/tractor', 'car/sedan'];
    this.zones.forEach((zn, i) => {
      const a = Math.atan2(zn.z, zn.x) + 0.9;
      const px = zn.x + Math.cos(a) * 11.5;
      const pz = zn.z + Math.sin(a) * 11.5;
      if (this.isFree(px, pz, 2, WORLD.roadW / 2 + 2)) this.solid(parked[i % parked.length], px, pz, { size: 3.2 }, 'box');
      const b = a - 1.8;
      const bx = zn.x + Math.cos(b) * 12;
      const bz = zn.z + Math.sin(b) * 12;
      if (this.isFree(bx, bz, 2, WORLD.roadW / 2 + 2)) {
        this.solid('racing/tent', bx, bz, { size: 5, rot: -b + Math.PI / 2 }, 'box');
      }
    });

    // Billboards and tents around the ring
    for (let i = 0; i < 10; i++) {
      const a = this.rand() * Math.PI * 2;
      const r = ringR + (this.rand() < 0.5 ? -1 : 1) * (WORLD.roadW / 2 + 5);
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;
      if (!this.isFree(x, z, 2.5, WORLD.roadW / 2 + 2)) continue;
      const key: ModelKey = (['racing/billboard', 'racing/tentClosed', 'racing/tentLong', 'racing/flagCheckers'] as const)[i % 4];
      this.solid(key, x, z, { size: key === 'racing/flagCheckers' ? 2 : 5, rot: -a + Math.PI / 2 }, key === 'racing/flagCheckers' ? 'circle' : 'box');
    }

    // Forest belt marking the edge of the world
    for (let i = 0; i < 260; i++) {
      const a = this.rand() * Math.PI * 2;
      const r = WORLD.bound + 2 + this.rand() * 22;
      const key: ModelKey = this.rand() < 0.5 ? 'toy/tree-pine' : 'toy/tree';
      this.place(key, Math.cos(a) * r, Math.sin(a) * r, { height: 4 + this.rand() * 4 });
    }
    // Scattered trees inside
    let placed = 0;
    for (let tries = 0; tries < 900 && placed < 110; tries++) {
      const a = this.rand() * Math.PI * 2;
      const r = WORLD.plazaR + 6 + this.rand() * (WORLD.bound - WORLD.plazaR - 8);
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;
      if (!this.isFree(x, z, 1.2)) continue;
      const roll = this.rand();
      const key: ModelKey = roll < 0.35 ? 'toy/tree' : roll < 0.7 ? 'toy/tree-pine' : roll < 0.85 ? 'racing/treeLarge' : 'racing/treeSmall';
      const h = key.startsWith('toy') ? 3.5 + this.rand() * 3.5 : 4 + this.rand() * 3;
      this.place(key, x, z, { height: h });
      this.colliders.push({ kind: 'circle', x, z, r: 0.7, h });
      placed++;
    }
  }

  private buildClutter() {
    // Slalom cones in the plaza
    for (let i = -3; i <= 3; i++) this.prop('car/cone', 15, i * 4 + 2, { height: 0.9 }, 0.3);
    // Cone ring for doughnuts
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      this.prop('car/cone', Math.cos(a) * 7, Math.sin(a) * 7 + 5, { height: 0.9 }, 0.3);
    }
    // Box stacks in the plaza
    for (const [bx, bz] of [[-15, -8], [7, -17], [-12, 14], [8, 16]]) {
      for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) this.prop('car/box', bx + i * 1.1, bz + j * 1.1, { height: 1 }, 1.2);
    }
    // Cones lining ramps and tyre stacks near zones
    for (const r of this.ramps) {
      const s = Math.sin(r.angle);
      const c = Math.cos(r.angle);
      for (const side of [-1, 1]) {
        const w = (r.width / 2 + 1.2) * side;
        this.prop('car/cone', r.x - s * 2 + c * w, r.z - c * 2 - s * w, { height: 0.9 }, 0.3);
      }
    }
    for (const zn of this.zones) {
      for (let i = 0; i < 5; i++) {
        const a = this.rand() * Math.PI * 2;
        const x = zn.x + Math.cos(a) * (13 + this.rand() * 4);
        const z = zn.z + Math.sin(a) * (13 + this.rand() * 4);
        if (this.roadDistance(x, z) < WORLD.roadW / 2) continue;
        this.prop(this.rand() < 0.5 ? 'car/debris-tire' : 'car/box', x, z, { height: 0.9 }, 0.8);
      }
    }
    // Item boxes floating around the field for fun
    for (let i = 0; i < 12; i++) {
      const a = this.rand() * Math.PI * 2;
      const r = 30 + this.rand() * 90;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;
      if (!this.isFree(x, z, 1)) continue;
      this.prop('toy/item-box', x, z, { height: 1.4 }, 0.6);
    }
  }

  /* ---------- simulation of props ---------- */

  updateProps(dt: number) {
    for (const p of this.props) {
      if (!p.awake) continue;
      p.vy -= 26 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      const g = this.heightAt(p.x, p.z);
      if (p.y <= g) {
        p.y = g;
        if (p.vy < -3) p.vy = -p.vy * 0.3;
        else p.vy = 0;
        const f = Math.exp(-4 * dt);
        p.vx *= f;
        p.vz *= f;
        p.spin.multiplyScalar(Math.exp(-5 * dt));
        // Settle upright-ish or on its side
        p.obj.rotation.x *= 1 - Math.min(1, dt * 1.5);
        p.obj.rotation.z *= 1 - Math.min(1, dt * 1.5);
      }
      for (const c of this.colliders) {
        if (c.kind !== 'circle') continue;
        const dx = p.x - c.x;
        const dz = p.z - c.z;
        const d = Math.hypot(dx, dz);
        if (d < c.r + p.r && d > 0.001) {
          p.x = c.x + (dx / d) * (c.r + p.r);
          p.z = c.z + (dz / d) * (c.r + p.r);
          const vn = (p.vx * dx + p.vz * dz) / d;
          if (vn < 0) {
            p.vx -= 1.5 * vn * (dx / d);
            p.vz -= 1.5 * vn * (dz / d);
          }
        }
      }
      p.obj.position.set(p.x, p.y, p.z);
      p.obj.rotation.x += p.spin.x * dt;
      p.obj.rotation.y += p.spin.y * dt;
      p.obj.rotation.z += p.spin.z * dt;
      if (p.y <= g + 0.001 && Math.hypot(p.vx, p.vz) < 0.05 && p.spin.lengthSq() < 0.01) p.awake = false;
    }
  }
}
