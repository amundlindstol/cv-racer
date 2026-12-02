import * as THREE from "three";
import { instanced, model, type ModelKey, type Placement } from "./assets";
import type { Project } from "./data/projects";
import { Track, TRACK } from "./track";

/* ------------------------------------------------------------------ */
/* Layout                                                              */
/* ------------------------------------------------------------------ */

const coarse =
  typeof matchMedia !== "undefined" && matchMedia("(pointer: coarse)").matches;

export const WORLD = {
  half: 160, // hub ground texture covers -half..half
  ringR: 60, // ring road radius
  roadW: 11,
  plazaR: 24, // central drift plaza
  hubR: 136, // scattered hub trees stay inside this; the forest starts at forestR
  forestR: 144,
  zoneR: 6, // radius that triggers a project
  /** Hard world edge. */
  minX: -200,
  maxX: 440,
  minZ: -200,
  maxZ: 200,
  /** Where the access road leaves the ring towards the track. */
  roadEndX: 194,
  garage: { x: 9.5, z: -35.5, r: 3.4 },
  /** Secret clearing far out in the woods. */
  secret: { x: -180, z: 180 },
  /** Big jump in the track infield. */
  megaRamp: { x: 255, z: -82 },
};

/** Forest clearings for 'minor' projects, in fill order. */
const CLEARINGS: [number, number][] = [
  [-160, -40],
  [40, 170],
  [285, 62],
  [-90, -168],
  [140, -170],
];

export interface ZoneSpot {
  x: number;
  z: number;
  project: Project;
  index: number;
  minor: boolean;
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
  kind: "circle";
  x: number;
  z: number;
  r: number;
  h: number;
  tag?: string;
}

export interface BoxCollider {
  kind: "box";
  x: number;
  z: number;
  hw: number; // half extent along local x
  hd: number; // half extent along local z
  rot: number;
  h: number;
  tag?: string;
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
  const t = Math.max(
    0,
    Math.min(1, ((x - s.ax) * dx + (z - s.az) * dz) / (dx * dx + dz * dz)),
  );
  return Math.hypot(x - (s.ax + dx * t), z - (s.az + dz * t));
}

const DEG = Math.PI / 180;
/** Angular sectors on the ring kept free of zones/ramps: start straight + pits, and the access road. */
const EXCLUDE: [number, number][] = [
  [-90 * DEG, 32 * DEG],
  [0, 14 * DEG],
];
const angDist = (a: number, b: number) =>
  Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
const excluded = (a: number) => EXCLUDE.some(([c, w]) => angDist(a, c) < w);

const GRID = 16;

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
  /** Tree positions, for the minimap. */
  trees: [number, number][] = [];
  spawn = { x: 0, z: -12, heading: Math.PI };
  track: Track;
  private rand = rng(7);
  private grid = new Map<number, Collider[]>();
  private static EMPTY: Collider[] = [];

  constructor(projects: Project[], track: Track) {
    this.track = track;
    this.layout(projects);
    this.buildGround();
    this.buildRamps();
    this.buildDecor();
    this.buildTrack();
    this.buildForest();
    this.buildClutter();
    this.buildGrid();
  }

  /* ---------- layout ---------- */

  private layout(projects: Project[]) {
    const { ringR, plazaR } = WORLD;
    const majors = projects.filter((p) => p.size !== "minor");
    const minors = projects.filter((p) => p.size === "minor");

    // Free arcs on the ring, as [start, length] in radians, going clockwise on screen (increasing angle).
    const arcs: [number, number][] = [];
    const sorted = [...EXCLUDE].sort((a, b) => a[0] - b[0]);
    for (let i = 0; i < sorted.length; i++) {
      const [c, w] = sorted[i];
      const [nc, nw] = sorted[(i + 1) % sorted.length];
      const s = c + w;
      let e = nc - nw;
      if (e <= s) e += Math.PI * 2;
      arcs.push([s, e - s]);
    }
    const total = arcs.reduce((a, [, l]) => a + l, 0);
    const at = (u: number) => {
      // u in [0, total) -> angle
      for (const [s, l] of arcs) {
        if (u < l) return s + u;
        u -= l;
      }
      return arcs[0][0];
    };
    const n = majors.length;
    const step = total / Math.max(1, n);
    majors.forEach((project, i) => {
      const a = at((i + 0.5) * step);
      const inner = i % 2 === 1;
      const r = inner ? ringR - 20 : ringR + 22;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;
      this.zones.push({
        x,
        z,
        project,
        index: this.zones.length,
        minor: false,
      });
      if (inner) {
        this.spokes.push({
          ax: Math.cos(a) * (plazaR - 2),
          az: Math.sin(a) * (plazaR - 2),
          bx: Math.cos(a) * ringR,
          bz: Math.sin(a) * ringR,
        });
      } else {
        this.spokes.push({
          ax: Math.cos(a) * ringR,
          az: Math.sin(a) * ringR,
          bx: x,
          bz: z,
        });
      }
    });
    minors.forEach((project, i) => {
      const [x, z] = CLEARINGS[i % CLEARINGS.length];
      this.zones.push({ x, z, project, index: this.zones.length, minor: true });
    });
    // Start straight from the plaza up to the ring, and the access road out to the drift track.
    this.spokes.push({ ax: 0, az: -plazaR + 2, bx: 0, bz: -ringR });
    this.spokes.push({ ax: ringR, az: 0, bx: WORLD.roadEndX, bz: 0 });

    // Ramps on the ring road, between zones, facing counter‑clockwise.
    const types = ["kicker", "table", "gap"] as const;
    for (let i = 0; i < n; i++) {
      const phi = at((i + 1) * step);
      if (excluded(phi) || i === n - 1) continue;
      const type = types[i % types.length];
      const angle = -phi; // tangent (−sinφ, cosφ) = (sin a, cos a)
      const dir = [Math.sin(angle), Math.cos(angle)];
      const cx = Math.cos(phi) * ringR;
      const cz = Math.sin(phi) * ringR;
      const add = (offset: number, profile: [number, number][], width = 9) => {
        const len = profile[profile.length - 1][0];
        this.ramps.push({
          x: cx + dir[0] * (offset - len / 2),
          z: cz + dir[1] * (offset - len / 2),
          angle,
          width,
          profile,
        });
      };
      if (type === "kicker")
        add(0, [
          [0, 0],
          [7, 1.8],
        ]);
      if (type === "table")
        add(0, [
          [0, 0],
          [6, 1.6],
          [10, 1.6],
          [17, 0],
        ]);
      if (type === "gap") {
        add(-7, [
          [0, 0],
          [6, 1.9],
        ]);
        add(9, [
          [0, 1.7],
          [9, 0],
        ]);
      }
    }
    // Launch ramp on the start straight.
    this.ramps.push({
      x: 0,
      z: -40,
      angle: Math.PI,
      width: 10,
      profile: [
        [0, 0],
        [8, 2.4],
      ],
    });
    // The mega ramp in the track infield. Heading +z.
    const mr = WORLD.megaRamp;
    this.ramps.push({
      x: mr.x,
      z: mr.z,
      angle: 0,
      width: 12,
      profile: [
        [0, 0],
        [16, 5.2],
      ],
    });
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
      if (u < 0 || u > p[p.length - 1][0] || Math.abs(w) > r.width / 2)
        continue;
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

  /** Distance to the nearest hub road centre line (ring, spokes). */
  roadDistance(x: number, z: number) {
    let d = Math.abs(Math.hypot(x, z) - WORLD.ringR);
    for (const s of this.spokes) d = Math.min(d, distToSegment(x, z, s));
    return d;
  }

  /** 'grass' slows the car down outside the hub. */
  surfaceAt(x: number, z: number): "road" | "grass" {
    if (x * x + z * z < 150 * 150) return "road";
    if (x > 140 && x < WORLD.roadEndX + 4 && Math.abs(z) < WORLD.roadW / 2 + 1)
      return "road";
    if (this.track.distance(x, z) < TRACK.width / 2 + 1.5) return "road";
    for (const zn of this.zones)
      if (zn.minor && Math.hypot(x - zn.x, z - zn.z) < 11) return "road";
    return "grass";
  }

  /** Colliders near a point (spatial hash). */
  near(x: number, z: number): Collider[] {
    return (
      this.grid.get(this.cell(Math.floor(x / GRID), Math.floor(z / GRID))) ??
      World.EMPTY
    );
  }

  private cell(i: number, j: number) {
    return (i + 1000) * 4096 + (j + 1000);
  }

  private buildGrid() {
    const pad = 2.5;
    for (const c of this.colliders) {
      const r = (c.kind === "circle" ? c.r : Math.hypot(c.hw, c.hd)) + pad;
      for (
        let i = Math.floor((c.x - r) / GRID);
        i <= Math.floor((c.x + r) / GRID);
        i++
      ) {
        for (
          let j = Math.floor((c.z - r) / GRID);
          j <= Math.floor((c.z + r) / GRID);
          j++
        ) {
          const k = this.cell(i, j);
          let a = this.grid.get(k);
          if (!a) this.grid.set(k, (a = []));
          a.push(c);
        }
      }
    }
  }

  private isFree(
    x: number,
    z: number,
    r: number,
    roadClear = WORLD.roadW / 2 + 1.5,
  ) {
    const d = Math.hypot(x, z);
    if (d < WORLD.plazaR + 3 + r) return false;
    if (this.roadDistance(x, z) < roadClear + r) return false;
    for (const zn of this.zones)
      if (Math.hypot(x - zn.x, z - zn.z) < 12 + r) return false;
    if (Math.hypot(x - WORLD.garage.x, z - WORLD.garage.z) < 6 + r)
      return false;
    for (const rp of this.ramps) {
      const len = rp.profile[rp.profile.length - 1][0];
      const mx = rp.x + (Math.sin(rp.angle) * len) / 2;
      const mz = rp.z + (Math.cos(rp.angle) * len) / 2;
      if (Math.hypot(x - mx, z - mz) < len / 2 + 6 + r) return false;
    }
    for (const c of this.colliders) {
      const cr = c.kind === "circle" ? c.r : Math.max(c.hw, c.hd);
      if (Math.hypot(x - c.x, z - c.z) < cr + r + 0.5) return false;
    }
    return true;
  }

  /* ---------- ground ---------- */

  private buildGround() {
    const S = coarse ? 2048 : 4096;
    const { half, ringR, roadW, plazaR } = WORLD;
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = S;
    const g = canvas.getContext("2d")!;
    const k = S / (half * 2);
    const P = (v: number) => (v + half) * k;

    // Grass with a bit of speckle so speed reads well.
    g.fillStyle = "#86c45a";
    g.fillRect(0, 0, S, S);
    for (let i = 0; i < (S / 2048) ** 2 * 26000; i++) {
      const l = this.rand();
      g.fillStyle = l < 0.5 ? "rgba(70,140,60,0.35)" : "rgba(170,215,110,0.35)";
      const s = (2 + this.rand() * 5) * (S / 2048);
      g.fillRect(this.rand() * S, this.rand() * S, s, s);
    }
    // Darker mown stripes, fading out towards the edge so it blends into the outer grass.
    g.fillStyle = "rgba(60,120,50,0.08)";
    g.save();
    g.beginPath();
    g.arc(P(0), P(0), (WORLD.hubR + 4) * k, 0, Math.PI * 2);
    g.clip();
    for (let x = 0; x < S; x += 64 * (S / 2048))
      g.fillRect(x, 0, 32 * (S / 2048), S);
    g.restore();
    // Soft edge: the outer plane uses the same base green.
    const edge = g.createRadialGradient(
      P(0),
      P(0),
      (half - 18) * k,
      P(0),
      P(0),
      half * k,
    );
    edge.addColorStop(0, "rgba(134,196,90,0)");
    edge.addColorStop(1, "rgba(134,196,90,1)");
    g.fillStyle = edge;
    g.fillRect(0, 0, S, S);

    const stroke = (w: number, style: string, dash: number[] = []) => {
      g.lineWidth = w * k;
      g.strokeStyle = style;
      g.setLineDash(dash.map((d) => d * k));
      g.lineCap = dash.length ? "butt" : "round";
      g.beginPath();
      g.arc(P(0), P(0), ringR * k, 0, Math.PI * 2);
      for (const s of this.spokes) {
        g.moveTo(P(s.ax), P(s.az));
        g.lineTo(P(s.bx), P(s.bz));
      }
      g.stroke();
    };
    stroke(roadW + 2.4, "#f1ede2");
    stroke(roadW + 2.4, "#e0463c", [2.4, 2.4]); // red/white curbs
    stroke(roadW, "#4b505c");
    stroke(0.45, "#f5d76e", [3, 3]);

    // Central plaza: asphalt with drift circles.
    g.setLineDash([]);
    g.fillStyle = "#f1ede2";
    g.beginPath();
    g.arc(P(0), P(0), (plazaR + 1.2) * k, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#545a66";
    g.beginPath();
    g.arc(P(0), P(0), plazaR * k, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = "rgba(255,255,255,0.55)";
    g.lineWidth = 0.35 * k;
    for (const r of [8, 16]) {
      g.beginPath();
      g.arc(P(0), P(0), r * k, 0, Math.PI * 2);
      g.stroke();
    }
    // Start grid
    for (let i = -2; i <= 2; i++) {
      for (let j = 0; j < 2; j++) {
        g.fillStyle = (i + j) % 2 === 0 ? "#ffffff" : "#222222";
        g.fillRect(
          P(i * 1.2 - 0.6),
          P(-plazaR + 1 + j * 1.2),
          1.2 * k,
          1.2 * k,
        );
      }
    }
    // Garage apron
    g.fillStyle = "#545a66";
    g.fillRect(P(WORLD.garage.x - 4), P(WORLD.garage.z - 8), 9 * k, 16 * k);

    // Zone plazas (only the ones on this texture)
    for (const zn of this.zones) {
      if (Math.abs(zn.x) > half - 12 || Math.abs(zn.z) > half - 12) continue;
      g.fillStyle = "#e9dcc0";
      g.beginPath();
      g.arc(P(zn.x), P(zn.z), 10 * k, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "#d6c6a3";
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

    // Outer world: a small tiling grass texture.
    const gc = document.createElement("canvas");
    gc.width = gc.height = 256;
    const gg = gc.getContext("2d")!;
    gg.fillStyle = "#86c45a";
    gg.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 1400; i++) {
      gg.fillStyle =
        this.rand() < 0.5 ? "rgba(70,140,60,0.35)" : "rgba(170,215,110,0.35)";
      const s = 1 + this.rand() * 2.5;
      gg.fillRect(this.rand() * 256, this.rand() * 256, s, s);
    }
    const gtex = new THREE.CanvasTexture(gc);
    gtex.colorSpace = THREE.SRGBColorSpace;
    gtex.wrapS = gtex.wrapT = THREE.RepeatWrapping;
    gtex.repeat.set(2000 / 24, 2000 / 24);
    gtex.anisotropy = 4;
    const outer = new THREE.Mesh(
      new THREE.PlaneGeometry(2000, 2000),
      new THREE.MeshStandardMaterial({ map: gtex, roughness: 1 }),
    );
    outer.rotation.x = -Math.PI / 2;
    outer.position.set(120, -0.02, 0);
    outer.receiveShadow = true;
    this.group.add(outer);

    // Access road outside the hub texture, plus dirt pads under the far zones.
    const asphalt = new THREE.MeshStandardMaterial({
      color: "#4b505c",
      roughness: 0.95,
    });
    const roadStart = half - 6;
    const road = new THREE.Mesh(
      new THREE.PlaneGeometry(WORLD.roadEndX + 4 - roadStart, roadW),
      asphalt,
    );
    road.rotation.x = -Math.PI / 2;
    road.position.set((roadStart + WORLD.roadEndX + 4) / 2, 0.02, 0);
    road.receiveShadow = true;
    this.group.add(road);
    const sand = new THREE.MeshStandardMaterial({
      color: "#d9c9a5",
      roughness: 1,
    });
    for (const zn of this.zones) {
      if (!zn.minor) continue;
      const pad = new THREE.Mesh(new THREE.CircleGeometry(10, 40), sand);
      pad.rotation.x = -Math.PI / 2;
      pad.position.set(zn.x, 0.015, zn.z);
      pad.receiveShadow = true;
      this.group.add(pad);
    }
  }

  /* ---------- ramps ---------- */

  private buildRamps() {
    const side = new THREE.MeshStandardMaterial({
      color: "#f08a24",
      roughness: 0.7,
      flatShading: true,
    });
    const top = new THREE.MeshStandardMaterial({
      color: "#e8e4da",
      roughness: 0.8,
      flatShading: true,
    });
    const chevMat = new THREE.MeshBasicMaterial({ color: "#f08a24" });
    for (const r of this.ramps) {
      const shape = new THREE.Shape();
      const p = r.profile;
      shape.moveTo(p[0][0], 0);
      for (const [u, h] of p) shape.lineTo(u, h);
      shape.lineTo(p[p.length - 1][0], 0);
      shape.closePath();
      const geo = new THREE.ExtrudeGeometry(shape, {
        depth: r.width,
        bevelEnabled: false,
      });
      geo.translate(0, 0, -r.width / 2);
      const mesh = new THREE.Mesh(geo, [side, top]);
      mesh.position.set(r.x, 0, r.z);
      mesh.rotation.y = r.angle - Math.PI / 2;
      mesh.castShadow = mesh.receiveShadow = true;
      this.group.add(mesh);

      // Chevrons on the climbing face so ramps read from above.
      const len = p[p.length - 1][0];
      for (let u = 1; u < len - 0.5; u += 2) {
        const h = this.heightAt(
          r.x + Math.sin(r.angle) * u,
          r.z + Math.cos(r.angle) * u,
        );
        if (h < 0.2) continue;
        const bar = new THREE.Mesh(
          new THREE.PlaneGeometry(r.width * 0.7, 0.5),
          chevMat,
        );
        bar.position.set(
          r.x + Math.sin(r.angle) * u,
          h + 0.03,
          r.z + Math.cos(r.angle) * u,
        );
        bar.rotation.order = "YXZ";
        bar.rotation.y = r.angle;
        bar.rotation.x = -Math.PI / 2;
        this.group.add(bar);
      }
    }
  }

  /* ---------- decor & clutter ---------- */

  private place(
    key: ModelKey,
    x: number,
    z: number,
    opts: { size?: number; height?: number; rot?: number; y?: number } = {},
  ) {
    const m = model(key, opts);
    m.position.set(x, opts.y ?? 0, z);
    m.rotation.y = opts.rot ?? this.rand() * Math.PI * 2;
    this.group.add(m);
    return m;
  }

  private solid(
    key: ModelKey,
    x: number,
    z: number,
    opts: { size?: number; height?: number; rot?: number } = {},
    collider: "circle" | "box" = "circle",
    tag?: string,
  ) {
    const m = this.place(key, x, z, opts);
    const s = m.userData.size as THREE.Vector3 | undefined;
    if (!s) return m;
    if (collider === "circle") {
      this.colliders.push({
        kind: "circle",
        x,
        z,
        r: Math.max(0.6, Math.min(s.x, s.z) * 0.32),
        h: s.y,
        tag,
      });
    } else {
      this.colliders.push({
        kind: "box",
        x,
        z,
        hw: s.x / 2,
        hd: s.z / 2,
        rot: m.rotation.y,
        h: s.y,
        tag,
      });
    }
    return m;
  }

  private prop(
    key: ModelKey,
    x: number,
    z: number,
    opts: { size?: number; height?: number },
    mass: number,
  ) {
    const m = this.place(key, x, z, opts);
    const s = m.userData.size as THREE.Vector3 | undefined;
    const r = s ? Math.max(s.x, s.z) / 2 : 0.4;
    this.props.push({
      obj: m,
      x,
      y: 0,
      z,
      vx: 0,
      vy: 0,
      vz: 0,
      spin: new THREE.Vector3(),
      r,
      h: s ? s.y : 1,
      mass,
      awake: false,
      home: [x, z],
    });
  }

  private buildDecor() {
    const { plazaR, ringR } = WORLD;

    // Grandstands and pits along the start straight
    for (let i = 0; i < 3; i++) {
      this.solid(
        "racing/grandStandCovered",
        -15,
        -30 - i * 7.5,
        { size: 7.5, rot: Math.PI / 2 },
        "box",
      );
    }
    this.solid(
      "racing/pitsGarage",
      15,
      -32,
      { size: 7, rot: -Math.PI / 2 },
      "box",
    );
    this.solid(
      "racing/pitsGarage",
      15,
      -39,
      { size: 7, rot: -Math.PI / 2 },
      "box",
    );
    this.solid("racing/bannerTowerRed", -9, -48, { height: 7, rot: 0 });
    this.solid("racing/bannerTowerGreen", 9, -48, { height: 7, rot: 0 });

    // Plaza light posts
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.25;
      const x = Math.cos(a) * (plazaR + 3);
      const z = Math.sin(a) * (plazaR + 3);
      if (this.roadDistance(x, z) < WORLD.roadW / 2 + 1) continue;
      this.solid("racing/lightPostModern", x, z, { height: 6, rot: -a });
    }

    // A police car parked at the plaza edge. Don't bump into it. Really.
    this.solid(
      "car/police",
      -19,
      6,
      { size: 2.9, rot: Math.PI / 2 },
      "box",
      "police",
    );

    // Each major zone gets a parked car and a tent.
    const parked: ModelKey[] = [
      "car/taxi",
      "car/van",
      "car/ambulance",
      "car/firetruck",
      "car/suv",
      "car/delivery",
      "car/garbage-truck",
      "car/tractor",
      "car/sedan",
    ];
    this.zones.forEach((zn, i) => {
      if (zn.minor) return;
      const a = Math.atan2(zn.z, zn.x) + 0.9;
      const px = zn.x + Math.cos(a) * 11.5;
      const pz = zn.z + Math.sin(a) * 11.5;
      if (this.isFree(px, pz, 2, WORLD.roadW / 2 + 2))
        this.solid(parked[i % parked.length], px, pz, { size: 3.2 }, "box");
      const b = a - 1.8;
      const bx = zn.x + Math.cos(b) * 12;
      const bz = zn.z + Math.sin(b) * 12;
      if (this.isFree(bx, bz, 2, WORLD.roadW / 2 + 2)) {
        this.solid(
          "racing/tent",
          bx,
          bz,
          { size: 5, rot: -b + Math.PI / 2 },
          "box",
        );
      }
    });

    // Billboards and tents around the ring
    for (let i = 0; i < 10; i++) {
      const a = this.rand() * Math.PI * 2;
      const r = ringR + (this.rand() < 0.5 ? -1 : 1) * (WORLD.roadW / 2 + 5);
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;
      if (!this.isFree(x, z, 2.5, WORLD.roadW / 2 + 2)) continue;
      const key: ModelKey = (
        [
          "racing/billboard",
          "racing/tentClosed",
          "racing/tentLong",
          "racing/flagCheckers",
        ] as const
      )[i % 4];
      this.solid(
        key,
        x,
        z,
        { size: key === "racing/flagCheckers" ? 2 : 5, rot: -a + Math.PI / 2 },
        key === "racing/flagCheckers" ? "circle" : "box",
      );
    }

    // Scattered trees inside the hub
    let placed = 0;
    for (let tries = 0; tries < 900 && placed < 110; tries++) {
      const a = this.rand() * Math.PI * 2;
      const r =
        WORLD.plazaR + 6 + this.rand() * (WORLD.hubR - WORLD.plazaR - 8);
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;
      if (!this.isFree(x, z, 1.2)) continue;
      const roll = this.rand();
      const key: ModelKey =
        roll < 0.35
          ? "toy/tree"
          : roll < 0.7
            ? "toy/tree-pine"
            : roll < 0.85
              ? "racing/treeLarge"
              : "racing/treeSmall";
      const h = key.startsWith("toy")
        ? 3.5 + this.rand() * 3.5
        : 4 + this.rand() * 3;
      this.place(key, x, z, { height: h });
      this.colliders.push({ kind: "circle", x, z, r: 0.7, h });
      this.trees.push([x, z]);
      placed++;
    }

    // Flags at the secret clearing, so it feels like a find.
    const s = WORLD.secret;
    this.solid("racing/flagCheckers", s.x + 4, s.z - 3, { size: 2, rot: 0.4 });
    this.solid("racing/flagGreen", s.x - 4, s.z - 2, { size: 2, rot: -0.3 });
  }

  private buildTrack() {
    const tr = this.track;
    const tyres: Placement[] = [];
    tr.build(this.group, (x, z) => {
      tyres.push({ x, z, rot: this.rand() * 6, height: 0.9 });
      this.colliders.push({ kind: "circle", x, z, r: 0.9, h: 0.9 });
    });
    this.group.add(instanced("car/debris-tire", tyres));

    // Start / finish gantry
    const g = tr.gate(0);
    const lights = tr.gate(0);
    const startFinishGate = this.place("racing/overheadLights", g.x, g.z, {
      size: TRACK.width + 2,
      rot: lights.heading + Math.PI,
    });
    startFinishGate.position.y = 0.01;
    for (const s of [-1, 1]) {
      this.colliders.push({
        kind: "circle",
        x: g.x + g.nx * s * (TRACK.width / 2 + 1.2),
        z: g.z + g.nz * s * (TRACK.width / 2 + 1.2),
        r: 0.7,
        h: 8,
      });
    }
    // Grandstands along the west straight (outside = -x side).
    for (let i = 0; i < 3; i++)
      this.solid(
        "racing/grandStandCovered",
        181,
        -48 - i * 8,
        { size: 7.5, rot: Math.PI / 2 },
        "box",
      );
    // Flags at each checkpoint so the route reads.
    for (let k = 1; k < TRACK.checkpoints; k++) {
      const c = tr.gate(k);
      for (const s of [-1, 1]) {
        const x = c.x + c.nx * s * (TRACK.width / 2 + 2.5);
        const z = c.z + c.nz * s * (TRACK.width / 2 + 2.5);
        if (tr.distance(x, z) < TRACK.width / 2 + 1.5) continue;
        this.solid(s < 0 ? "racing/flagRed" : "racing/flagGreen", x, z, {
          size: 1.6,
          rot: c.heading,
        });
      }
    }
  }

  private buildForest() {
    const spacing = coarse ? 12 : 10;
    const kinds: ModelKey[] = [
      "toy/tree-pine",
      "toy/tree",
      "racing/treeLarge",
      "toy/tree-pine",
    ];
    const buckets = new Map<ModelKey, Placement[]>();
    const keep: [number, number, number][] = [
      ...this.zones
        .filter((z) => z.minor)
        .map((z) => [z.x, z.z, 16] as [number, number, number]),
      [WORLD.secret.x, WORLD.secret.z, 12],
    ];
    const mr = WORLD.megaRamp;
    const { minX, maxX, minZ, maxZ } = WORLD;
    for (let x = minX - 20; x <= maxX + 20; x += spacing) {
      for (let z = minZ - 20; z <= maxZ + 20; z += spacing) {
        const px = x + (this.rand() - 0.5) * spacing * 0.9;
        const pz = z + (this.rand() - 0.5) * spacing * 0.9;
        if (px * px + pz * pz < WORLD.forestR ** 2) continue;
        if (px > 120 && px < WORLD.roadEndX + 10 && Math.abs(pz) < 14) continue;
        if (keep.some(([cx, cz, r]) => Math.hypot(px - cx, pz - cz) < r))
          continue;
        if (
          px > mr.x - 14 &&
          px < mr.x + 14 &&
          pz > mr.z - 22 &&
          pz < mr.z + 70
        )
          continue;
        // A narrow trail towards the secret clearing, to reward the curious.
        const td = this.track.distance(px, pz);
        if (td < TRACK.width / 2 + 12) continue;
        // The track infield stays mostly open.
        const outside = px < minX || px > maxX || pz < minZ || pz > maxZ;
        const infield =
          px > 205 &&
          px < 395 &&
          pz > -110 &&
          pz < 115 &&
          this.insideTrack(px, pz);
        if (infield && this.rand() < 0.75) continue;
        const key = kinds[Math.floor(this.rand() * kinds.length)];
        const h = 4 + this.rand() * 4;
        let a = buckets.get(key);
        if (!a) buckets.set(key, (a = []));
        a.push({ x: px, z: pz, rot: this.rand() * Math.PI * 2, height: h });
        this.trees.push([px, pz]);
        if (!outside)
          this.colliders.push({ kind: "circle", x: px, z: pz, r: 0.75, h });
      }
    }
    for (const [key, items] of buckets) this.group.add(instanced(key, items));
  }

  /** Point-in-polygon against the track centre line. */
  insideTrack(x: number, z: number) {
    const pts = this.track.pts;
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i];
      const b = pts[j];
      if (
        a.y > z !== b.y > z &&
        x < ((b.x - a.x) * (z - a.y)) / (b.y - a.y) + a.x
      )
        inside = !inside;
    }
    return inside;
  }

  private buildClutter() {
    // Slalom cones in the plaza
    for (let i = -3; i <= 3; i++)
      this.prop("car/cone", 15, i * 4 + 2, { height: 0.9 }, 0.3);
    // Cone ring for doughnuts
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      this.prop(
        "car/cone",
        Math.cos(a) * 7,
        Math.sin(a) * 7 + 5,
        { height: 0.9 },
        0.3,
      );
    }
    // Box stacks in the plaza
    for (const [bx, bz] of [
      [-15, -8],
      [7, -17],
      [-12, 14],
      [8, 16],
    ]) {
      for (let i = 0; i < 3; i++)
        for (let j = 0; j < 2; j++)
          this.prop("car/box", bx + i * 1.1, bz + j * 1.1, { height: 1 }, 1.2);
    }
    // Cones lining ramps and tyre stacks near zones
    for (const r of this.ramps) {
      const s = Math.sin(r.angle);
      const c = Math.cos(r.angle);
      for (const side of [-1, 1]) {
        const w = (r.width / 2 + 1.2) * side;
        this.prop(
          "car/cone",
          r.x - s * 2 + c * w,
          r.z - c * 2 - s * w,
          { height: 0.9 },
          0.3,
        );
      }
    }
    for (const zn of this.zones) {
      for (let i = 0; i < (zn.minor ? 3 : 5); i++) {
        const a = this.rand() * Math.PI * 2;
        const x = zn.x + Math.cos(a) * (13 + this.rand() * 4);
        const z = zn.z + Math.sin(a) * (13 + this.rand() * 4);
        if (this.roadDistance(x, z) < WORLD.roadW / 2) continue;
        this.prop(
          this.rand() < 0.5 ? "car/debris-tire" : "car/box",
          x,
          z,
          { height: 0.9 },
          0.8,
        );
      }
    }
    // Item boxes floating around the field, and a few at the secret clearing
    for (let i = 0; i < 12; i++) {
      const a = this.rand() * Math.PI * 2;
      const r = 30 + this.rand() * 90;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;
      if (!this.isFree(x, z, 1)) continue;
      this.prop("toy/item-box", x, z, { height: 1.4 }, 0.6);
    }
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      this.prop(
        "toy/item-box",
        WORLD.secret.x + Math.cos(a) * 5,
        WORLD.secret.z + Math.sin(a) * 5,
        { height: 1.4 },
        0.6,
      );
    }
    // Cone chicanes on the track straights
    for (const k of [2, 6]) {
      const c = this.track.gate(k);
      for (let i = 0; i < 4; i++) {
        const along = 18 + i * 6;
        const side = (i % 2 ? 1 : -1) * 3;
        this.prop(
          "car/cone",
          c.x + Math.sin(c.heading) * along + c.nx * side,
          c.z + Math.cos(c.heading) * along + c.nz * side,
          { height: 0.9 },
          0.3,
        );
      }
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
      for (const c of this.near(p.x, p.z)) {
        if (c.kind !== "circle") continue;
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
      p.x = Math.max(WORLD.minX, Math.min(WORLD.maxX, p.x));
      p.z = Math.max(WORLD.minZ, Math.min(WORLD.maxZ, p.z));
      p.obj.position.set(p.x, p.y, p.z);
      p.obj.rotation.x += p.spin.x * dt;
      p.obj.rotation.y += p.spin.y * dt;
      p.obj.rotation.z += p.spin.z * dt;
      if (
        p.y <= g + 0.001 &&
        Math.hypot(p.vx, p.vz) < 0.05 &&
        p.spin.lengthSq() < 0.01
      )
        p.awake = false;
    }
  }
}
