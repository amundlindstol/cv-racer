import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { instanced, model, type ModelKey, type Placement } from "./assets";
import type { Project } from "./data/projects";
import { buildRoad, Path } from "./path";
import { Track } from "./track";

/* ------------------------------------------------------------------ */
/* Layout                                                              */
/* ------------------------------------------------------------------ */

const coarse =
  typeof matchMedia !== "undefined" && matchMedia("(pointer: coarse)").matches;

export const WORLD = {
  half: 160, // the hub: lawn, roads and plazas lie inside -half..half
  ringR: 60, // ring road radius
  roadW: 11,
  plazaR: 24, // central drift plaza
  hubR: 136, // scattered hub trees stay inside this; the forest starts at forestR
  forestR: 144,
  zoneR: 6, // radius that triggers a project
  /** Hard world edge. */
  minX: -350,
  maxX: 440,
  minZ: -350,
  maxZ: 320,
  /** Where the access road leaves the ring towards the track. */
  roadEndX: 194,
  garage: { x: 9.5, z: -35.5, r: 3.4 },
  /** Secret clearing far out in the woods. */
  secret: { x: -180, z: 180 },
  /** Big jump in the track infield. */
  megaRamp: { x: 255, z: -82 },
  /** Where the project road meets the access road and the drift track road leaves it. */
  cross: { x: 165, z: 0 },
  /** The project road: narrower than the hub roads, made for taking it slow. */
  pathW: 10,
  /** Pit stop pads: centre this far from the project road's centre line. */
  pitOffset: 14.5,
  pitR: 9.5,
  /** Empty pit stops after the newest project, for the next ones. */
  emptyPits: 4,
  /** The same on the hobby road. */
  emptyHobbyPits: 4,
};

/**
 * The project road: north from the ring, a wander through the woods and down
 * to the crossroads by the racing track. Projects sit in pit stops beside it.
 */
const PROJECT_ROAD: [number, number][] = [
  [0, -60], [0, -120], [0, -165], [-20, -205], [-55, -230], [-65, -268], [-40, -300], [5, -312],
  [50, -300], [75, -262], [105, -232], [145, -245], [175, -285], [215, -300], [250, -275], [258, -232],
  [235, -195], [195, -175], [168, -145], [160, -100], [162, -50], [165, 0],
];

/**
 * The hobby road: west from the ring, a loop through the woods and back to the
 * ring further north. Room for more stops: raise emptyHobbyPits or stretch the loop.
 */
const HOBBY_ROAD: [number, number][] = [
  [-60, 0], [-115, 0], [-165, 4], [-205, 25], [-250, 28], [-292, 5], [-305, -38], [-285, -78],
  [-290, -122], [-262, -155], [-218, -158], [-182, -134], [-145, -118], [-95, -90], [-42.4, -42.4],
];

/** From the crossroads south to the drift track's start straight. */
const DRIFT_ROAD: [number, number][] = [
  [165, 0], [165, 40], [164, 90], [168, 130], [180, 158], [198, 172], [214, 180],
];

/** A pit stop beside the project or hobby road. Empty ones wait for future projects. */
export interface Pit {
  x: number;
  z: number;
  /** Direction from the pad towards the road. */
  fx: number;
  fz: number;
  project?: Project;
}

export interface ZoneSpot {
  x: number;
  z: number;
  project: Project;
  /** Order along its road (oldest project first). */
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
  /** Bumps on the project road: no cones beside them. */
  small?: boolean;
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
/** Where the hobby road leaves and rejoins the ring: no ramps there either. */
const HOBBY_EXITS = [HOBBY_ROAD[0], HOBBY_ROAD[HOBBY_ROAD.length - 1]].map(([x, z]) => Math.atan2(z, x));
const excluded = (a: number) =>
  EXCLUDE.some(([c, w]) => angDist(a, c) < w) || HOBBY_EXITS.some((c) => angDist(a, c) < 14 * DEG);

const GRID = 16;

/* ------------------------------------------------------------------ */
/* Ground pieces                                                       */
/* ------------------------------------------------------------------ */

/** Lay an XY geometry flat on the ground, facing up. */
const lay = (g: THREE.BufferGeometry) => g.rotateX(-Math.PI / 2);

/** A strip `w` wide from (ax, az) to (bx, bz). */
function strip(ax: number, az: number, bx: number, bz: number, w: number) {
  const dx = bx - ax;
  const dz = bz - az;
  return lay(new THREE.PlaneGeometry(Math.hypot(dx, dz), w))
    .rotateY(Math.atan2(-dz, dx))
    .translate((ax + bx) / 2, 0, (az + bz) / 2);
}

/** An axis-aligned rectangle from (x0, z0) to (x1, z1). */
const rect = (x0: number, z0: number, x1: number, z1: number) =>
  strip(x0, (z0 + z1) / 2, x1, (z0 + z1) / 2, z1 - z0);

const disc = (x: number, z: number, r: number, segments = 48) =>
  lay(new THREE.CircleGeometry(r, segments)).translate(x, 0, z);

const ring = (x: number, z: number, r0: number, r1: number, segments: number, start = 0, length = Math.PI * 2) =>
  lay(new THREE.RingGeometry(r0, r1, segments, 1, start, length)).translate(x, 0, z);

/**
 * Speckled grass that tiles every 12 m, fine enough to stay sharp from the
 * game camera. `size` is the plane it covers, in metres.
 */
function grassTexture(size: number) {
  const TILE = 12;
  const S = coarse ? 512 : 1024;
  const k = S / TILE;
  const c = document.createElement("canvas");
  c.width = c.height = S;
  const g = c.getContext("2d")!;
  g.fillStyle = "#86c45a";
  g.fillRect(0, 0, S, S);
  const rand = rng(11);
  const speck = (n: number, min: number, max: number) => {
    for (let i = 0; i < n; i++) {
      g.fillStyle = rand() < 0.5 ? "rgba(70,140,60,0.35)" : "rgba(170,215,110,0.35)";
      const s = (min + rand() * (max - min)) * k;
      const x = rand() * S;
      const y = rand() * S;
      // Draw across the edges too so the tile repeats without a seam.
      for (const ox of [0, -S]) for (const oy of [0, -S]) g.fillRect(x + ox, y + oy, s, s);
    }
  };
  speck(110, 0.3, 0.9);
  speck(900, 0.06, 0.22);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(size / TILE, size / TILE);
  tex.anisotropy = 8;
  return tex;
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
  /** Tree positions, for the minimap. */
  trees: [number, number][] = [];
  spawn = { x: 0, z: -12, heading: Math.PI };
  track: Track;
  drift: Track;
  /** The project road, the hobby road and the road from the crossroads to the drift track. */
  road = new Path(PROJECT_ROAD, false);
  hobbyRoad = new Path(HOBBY_ROAD, false);
  driftRoad = new Path(DRIFT_ROAD, false);
  roads = [this.road, this.hobbyRoad, this.driftRoad];
  pits: Pit[] = [];
  private rand = rng(7);
  private grid = new Map<number, Collider[]>();
  private static EMPTY: Collider[] = [];

  constructor(projects: Project[], track: Track, drift: Track) {
    this.track = track;
    this.drift = drift;
    this.layout(projects);
    this.buildGround();
    this.buildRamps();
    this.buildDecor();
    this.buildPits();
    this.buildTrack(track, false);
    this.buildTrack(drift, true);
    this.buildForest();
    this.buildClutter();
    this.buildGrid();
  }

  /* ---------- layout ---------- */

  private layout(projects: Project[]) {
    const { ringR, plazaR } = WORLD;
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
    const n = 8;
    const step = total / n;

    const pits = this.layoutPits(this.road, projects.filter((p) => !p.hobby), WORLD.emptyPits, 115, 110);
    const hobbyPits = this.layoutPits(this.hobbyRoad, projects.filter((p) => p.hobby), WORLD.emptyHobbyPits, 110, 170);

    // Start straight from the plaza up to the ring, the way west to the hobby road,
    // and the access road out to the racing track.
    this.spokes.push({ ax: 0, az: -plazaR + 2, bx: 0, bz: -ringR });
    this.spokes.push({ ax: -plazaR + 2, az: 0, bx: -ringR, bz: 0 });
    this.spokes.push({ ax: ringR, az: 0, bx: WORLD.roadEndX, bz: 0 });

    // Ramps on the ring road, facing counter‑clockwise.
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
    this.layoutBumps(this.road, pits);
    this.layoutBumps(this.hobbyRoad, hobbyPits);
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

  /**
   * Pit stops along a road, oldest project first, then a few empty ones. The
   * first is `s0` metres in and the last `tail` metres from the end. They
   * alternate sides; a pad that would sit on another stretch of road, a track
   * or another pad moves to the other side or a bit further on.
   */
  private layoutPits(road: Path, projects: Project[], empty: number, s0: number, tail: number) {
    const { pitOffset, pitR } = WORLD;
    const pits: Pit[] = [];
    const list: (Project | undefined)[] = [
      ...[...projects].reverse(), // they come newest first
      ...Array.from({ length: empty }, () => undefined),
    ];
    const s1 = road.length - tail;
    const gap = (s1 - s0) / Math.max(1, list.length - 1);
    const ok = (x: number, z: number, gx: number, gz: number) =>
      road.distance(x, z) > pitOffset - 0.6 &&
      road.distance(gx, gz) > pitOffset + pitR &&
      this.track.distance(x, z) > this.track.width / 2 + pitR + 8 &&
      this.track.distance(gx, gz) > this.track.width / 2 + 8 &&
      Math.hypot(x, z) > WORLD.forestR &&
      [...this.pits, ...pits].every((p) => Math.hypot(p.x - x, p.z - z) > pitR * 2 + 4);
    let side = 1;
    list.forEach((project, i) => {
      for (let tries = 0; tries < 24; tries++) {
        const sgn = tries % 2 ? -side : side;
        const p = road.at(s0 + i * gap + Math.floor(tries / 2) * 4);
        const x = p.x + p.nx * sgn * pitOffset;
        const z = p.z + p.nz * sgn * pitOffset;
        const gx = p.x + p.nx * sgn * (pitOffset + pitR + 3);
        const gz = p.z + p.nz * sgn * (pitOffset + pitR + 3);
        if (!ok(x, z, gx, gz) && tries < 23) continue;
        pits.push({ x, z, fx: -p.nx * sgn, fz: -p.nz * sgn, project });
        side = -sgn;
        break;
      }
    });
    pits.forEach((p, index) => {
      if (p.project) this.zones.push({ x: p.x, z: p.z, project: p.project, index, minor: false });
    });
    this.pits.push(...pits);
    return pits;
  }

  /**
   * Humps, tables and whoops between the pit stops: easy at a cruise, a
   * handful at full speed. They're symmetric, so the road drives both ways.
   */
  private layoutBumps(road: Path, pits: Pit[]) {
    const kinds: [number, number][][] = [
      [[0, 0], [3, 0.7], [6, 0]],
      [[0, 0], [4, 0.8], [8, 0.8], [12, 0]],
      [[0, 0], [2.5, 0.45], [5, 0], [7.5, 0.45], [10, 0], [12.5, 0.45], [15, 0]],
    ];
    const at = (s: number) => road.nearest(pits[s].x, pits[s].z).i * road.spacing;
    // The straight out of the hub, then the gaps between pit stops.
    const gaps: [number, number][] = [[20, at(0) - 20]];
    for (let i = 0; i + 1 < pits.length; i++) gaps.push([at(i) + 13, at(i + 1) - 13]);
    // The straightest stretch in [a, b] that fits `len`, or -1 if none turns less than `max`.
    const straightest = (a: number, b: number, len: number, max: number) => {
      let best = -1;
      let bt = max;
      for (let u = a; u + len <= b; u += 2) {
        const t = Math.max(...[0, len / 2, len].map((d) => Math.abs(road.turn(road.at(u + d).i))));
        if (t < bt) {
          bt = t;
          best = u;
        }
      }
      return best;
    };
    let k = 0;
    let last = -Infinity;
    for (const [a, b] of gaps) {
      if (a - last < 70) continue;
      // Long ones need a straight; the short hump also fits a gentle bend.
      let profile = kinds[k % kinds.length];
      let u = straightest(a, b, profile[profile.length - 1][0], 0.25);
      if (u < 0) {
        profile = kinds[0];
        u = straightest(a, b, 6, 0.45);
      }
      if (u < 0) continue;
      const p = road.at(u);
      this.ramps.push({ x: p.x, z: p.z, angle: p.heading, width: WORLD.pathW - 2, profile, small: true });
      last = u;
      if (profile !== kinds[0] || k % kinds.length === 0) k++;
    }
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
    for (const r of this.roads) d = Math.min(d, r.distance(x, z));
    return d;
  }

  /** 'grass' slows the car down outside the hub. */
  surfaceAt(x: number, z: number): "road" | "grass" {
    if (x * x + z * z < 150 * 150) return "road";
    if (x > 140 && x < WORLD.roadEndX + 4 && Math.abs(z) < WORLD.roadW / 2 + 1)
      return "road";
    if (this.track.distance(x, z) < this.track.width / 2 + 1.5) return "road";
    if (this.drift.distance(x, z) < this.drift.width / 2 + 1.5) return "road";
    if (this.roads.some((r) => r.distance(x, z) < WORLD.pathW / 2 + 1)) return "road";
    for (const p of this.pits)
      if (Math.hypot(x - p.x, z - p.z) < WORLD.pitR + 0.5) return "road";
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
    for (const p of this.pits)
      if (Math.hypot(x - p.x, z - p.z) < 12 + r) return false;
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
    const { half, ringR, roadW, plazaR } = WORLD;
    // The ground used to be one canvas texture speckled with this.rand(). Burn
    // the same number of draws so trees and clutter keep their places, on
    // phones too (they drew fewer, so their world differed from desktops').
    for (let i = 0; i < 421_600; i++) this.rand();

    // Grass everywhere: a fine tiling texture, sharp up close.
    const outer = new THREE.Mesh(
      new THREE.PlaneGeometry(2000, 2000),
      new THREE.MeshStandardMaterial({ map: grassTexture(2000), roughness: 1 }),
    );
    outer.rotation.x = -Math.PI / 2;
    outer.position.set(120, -0.02, 0);
    outer.receiveShadow = true;
    this.group.add(outer);

    // Roads, curbs and markings are flat meshes rather than paint on a texture,
    // so they stay as sharp as the cars. They don't write depth and draw in
    // renderOrder, so each layer covers the ones before it, like paint.
    let layer = 0;
    const flat = (
      geos: THREE.BufferGeometry[],
      color: string,
      extra: THREE.MeshStandardMaterialParameters = {},
    ) => {
      const mesh = new THREE.Mesh(
        mergeGeometries(geos),
        new THREE.MeshStandardMaterial({ color, roughness: 1, depthWrite: false, ...extra }),
      );
      geos.forEach((g) => g.dispose());
      mesh.position.y = 0.01;
      mesh.renderOrder = ++layer;
      mesh.receiveShadow = true;
      this.group.add(mesh);
    };

    // Darker mown stripes on the hub lawn. Custom blending keeps them in the
    // opaque pass, under the roads (transparent meshes would draw on top).
    const stripes: THREE.BufferGeometry[] = [];
    const lawnR = WORLD.hubR + 4;
    for (let x = -half; x < half; x += 10) {
      const xc = x + 2.5;
      if (Math.abs(xc) >= lawnR) continue;
      const h = Math.sqrt(lawnR ** 2 - xc ** 2);
      stripes.push(rect(x, -h, x + 5, h));
    }
    flat(stripes, "#3c7832", { opacity: 0.045, blending: THREE.CustomBlending });

    // The ring road and its spokes. The access road is cut where the hub ends:
    // a plain asphalt strip takes it on to the racing track.
    const spokes = this.spokes.map((s) => ({ ...s, bx: Math.min(s.bx, half), cut: s.bx > half }));
    const solid = (w: number) => [
      ring(0, 0, ringR - w / 2, ringR + w / 2, 256),
      ...spokes.flatMap((s) => [
        strip(s.ax, s.az, s.bx, s.bz, w),
        disc(s.ax, s.az, w / 2),
        ...(s.cut ? [] : [disc(s.bx, s.bz, w / 2)]),
      ]),
    ];
    const dashed = (w: number, on: number) => {
      const out: THREE.BufferGeometry[] = [];
      const n = Math.round((2 * Math.PI * ringR) / (on * 2));
      const step = (2 * Math.PI) / n;
      for (let i = 0; i < n; i++) out.push(ring(0, 0, ringR - w / 2, ringR + w / 2, 6, i * step, step / 2));
      for (const s of spokes) {
        const len = Math.hypot(s.bx - s.ax, s.bz - s.az);
        const ux = (s.bx - s.ax) / len;
        const uz = (s.bz - s.az) / len;
        for (let d = 0; d < len; d += on * 2) {
          const e = Math.min(d + on, len);
          out.push(strip(s.ax + ux * d, s.az + uz * d, s.ax + ux * e, s.az + uz * e, w));
        }
      }
      return out;
    };
    flat(solid(roadW + 2.4), "#f1ede2");
    flat(dashed(roadW + 2.4, 2.4), "#e0463c"); // red/white curbs
    flat(solid(roadW), "#4b505c");
    flat(dashed(0.45, 3), "#f5d76e");

    // Central plaza: asphalt with drift circles and a start grid.
    flat([disc(0, 0, plazaR + 1.2, 128)], "#f1ede2");
    flat([disc(0, 0, plazaR, 128)], "#545a66");
    flat([8, 16].map((r) => ring(0, 0, r - 0.175, r + 0.175, 128)), "#b2b5ba"); // 55 % white
    const squares: THREE.BufferGeometry[][] = [[], []];
    for (let i = -2; i <= 2; i++) {
      for (let j = 0; j < 2; j++) {
        const x = i * 1.2 - 0.6;
        const z = -plazaR + 1 + j * 1.2;
        squares[(i + j + 4) % 2].push(rect(x, z, x + 1.2, z + 1.2));
      }
    }
    flat(squares[0], "#ffffff");
    flat(squares[1], "#222222");
    // Garage apron
    const { garage } = WORLD;
    flat([rect(garage.x - 4, garage.z - 8, garage.x + 5, garage.z + 8)], "#545a66");
    // Access road outside the hub.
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

    // The project, hobby and drift track roads, and a round patch where they cross the access road.
    buildRoad(this.road, this.group, WORLD.pathW);
    buildRoad(this.hobbyRoad, this.group, WORLD.pathW);
    buildRoad(this.driftRoad, this.group, WORLD.pathW, 8, (x, z) => this.drift.distance(x, z) > this.drift.width / 2 + WORLD.pathW / 2 + 1);
    const { cross } = WORLD;
    const patch = new THREE.Mesh(new THREE.CircleGeometry(8, 40), asphalt);
    patch.rotation.x = -Math.PI / 2;
    patch.position.set(cross.x, 0.025, cross.z);
    patch.receiveShadow = true;
    this.group.add(patch);

    // Pit stop pads: grey with a white rim, gold for featured projects.
    for (const p of this.pits) {
      const rim = new THREE.Mesh(
        new THREE.CircleGeometry(WORLD.pitR, 48),
        new THREE.MeshStandardMaterial({ color: p.project?.featured ? "#f5b301" : "#f1ede2", roughness: 1 }),
      );
      rim.rotation.x = -Math.PI / 2;
      rim.position.set(p.x, 0.015, p.z);
      rim.receiveShadow = true;
      this.group.add(rim);
      const pad = new THREE.Mesh(new THREE.CircleGeometry(WORLD.pitR - 0.6, 48), asphalt);
      pad.rotation.x = -Math.PI / 2;
      pad.position.set(p.x, 0.02, p.z);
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

  /** A garage behind each pit stop, facing the road; empty stops get a shut one. */
  private buildPits() {
    const parked: ModelKey[] = ["car/taxi", "car/van", "car/suv", "car/delivery", "car/sedan", "car/tractor"];
    this.pits.forEach((p, i) => {
      const rot = Math.atan2(p.fx, p.fz);
      const back = WORLD.pitR + 3.5;
      const gx = p.x - p.fx * back;
      const gz = p.z - p.fz * back;
      this.solid(p.project ? "racing/pitsGarage" : "racing/pitsGarageClosed", gx, gz, { size: 8, rot }, "box");
      // Side-by-side along the road: a light post on one side, a car or tent on the other.
      const sx = -p.fz;
      const sz = p.fx;
      this.solid("racing/lightColored", gx + sx * 7, gz + sz * 7, { height: 5, rot });
      if (!p.project) return;
      if (i % 2) this.solid(parked[i % parked.length], gx - sx * 7.5, gz - sz * 7.5, { size: 3.2, rot: rot + Math.PI / 2 }, "box");
      else this.solid("racing/tentRoof", gx - sx * 7.5, gz - sz * 7.5, { size: 4.5, rot }, "box");
    });
  }

  private buildTrack(tr: Track, drift: boolean) {
    const W = tr.width;
    const tyres: Placement[] = [];
    tr.build(this.group, (x, z) => {
      // Keep the way in open: no tyre walls across a road that joins the track.
      if (this.roadDistance(x, z) < WORLD.pathW / 2 + 3) return;
      tyres.push({ x, z, rot: this.rand() * 6, height: 0.9 });
      this.colliders.push({ kind: "circle", x, z, r: 0.9, h: 0.9 });
    });
    this.group.add(instanced("car/debris-tire", tyres));

    // Start / finish gantry
    const g = tr.gate(0);
    const startFinishGate = this.place(drift ? "racing/overheadRound" : "racing/overheadLights", g.x, g.z, {
      size: W + 2,
      rot: g.heading + Math.PI,
    });
    startFinishGate.position.y = 0.01;
    for (const s of [-1, 1]) {
      this.colliders.push({
        kind: "circle",
        x: g.x + g.nx * s * (W / 2 + 1.2),
        z: g.z + g.nz * s * (W / 2 + 1.2),
        r: 0.7,
        h: 8,
      });
    }
    if (drift) {
      // A radar for the judges and a billboard outside the top straight (north side); no stands, they clipped the track.
      // Spots along the north side, skipping any that would block the access road or the gantry.
      const spots: number[] = [];
      for (let x = 170; x < 300 && spots.length < 5; x += 12) {
        if (this.driftRoad.distance(x, 164) < WORLD.pathW / 2 + 8) continue;
        if (tr.distance(x, 164) < W / 2 + 6 || Math.abs(x - g.x) < 8) continue;
        spots.push(x);
      }
      if (spots[3] !== undefined) this.solid("racing/radarEquipment", spots[3], 167, { height: 3, rot: 0.3 });
      if (spots[4] !== undefined) this.solid("racing/billboardLow", spots[4], 169, { size: 6, rot: 0 }, "box");
    } else {
      // Grandstands along the west straight (outside = -x side).
      for (let i = 0; i < 3; i++)
        this.solid(
          "racing/grandStandCovered",
          181,
          -48 - i * 8,
          { size: 7.5, rot: Math.PI / 2 },
          "box",
        );
    }
    // Flags at each checkpoint so the route reads.
    for (let k = 1; k < tr.checkpoints; k++) {
      const c = tr.gate(k);
      for (const s of [-1, 1]) {
        const x = c.x + c.nx * s * (W / 2 + 2.5);
        const z = c.z + c.nz * s * (W / 2 + 2.5);
        if (tr.distance(x, z) < W / 2 + 1.5) continue;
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
      ...this.pits.map((p) => [p.x - p.fx * 5, p.z - p.fz * 5, 21] as [number, number, number]),
      [WORLD.secret.x, WORLD.secret.z, 12],
      [WORLD.cross.x, WORLD.cross.z, 16],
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
        if (td < this.track.width / 2 + 12) continue;
        if (this.roads.some((r) => r.distance(px, pz) < WORLD.pathW / 2 + 7)) continue;
        if (this.drift.distance(px, pz) < this.drift.width / 2 + 10) continue;
        if (pz > 150 && pz < 300 && px > 170 && px < 340 && this.insideTrack(px, pz, this.drift)) continue;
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
  insideTrack(x: number, z: number, track = this.track) {
    const pts = track.pts;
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
      if (r.small) continue;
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
