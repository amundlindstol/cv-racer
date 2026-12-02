import * as THREE from 'three';
import { model, type ModelKey } from './assets';
import { CAR_SIZES } from './car';
import type { CarState } from './net';
import type { World } from './world';

/** A car driven by another player: smoothed towards the last received state. */
class RemoteCar {
  root = new THREE.Group();
  lastSeen = performance.now();
  drifting = false;
  private key: ModelKey | null = null;
  private body?: THREE.Object3D;
  private wheels: { node: THREE.Object3D; front: boolean; radius: number }[] = [];
  private target: CarState;
  private x: number;
  private z: number;
  private r: number;
  private steer = 0;
  private spin = 0;

  constructor(s: CarState, private world: World) {
    this.target = s;
    this.x = s.x;
    this.z = s.z;
    this.r = s.r;
    this.apply(s);
    this.place();
  }

  apply(s: CarState) {
    this.target = s;
    this.lastSeen = performance.now();
    this.drifting = s.d;
    // Only accept model keys we know, never build from arbitrary strings.
    if (s.c !== this.key && s.c in CAR_SIZES) this.setModel(s.c as ModelKey);
  }

  private setModel(key: ModelKey) {
    this.key = key;
    if (this.body) this.root.remove(this.body);
    this.body = model(key, { size: CAR_SIZES[key] ?? 2.7 });
    this.wheels = [];
    this.body.updateMatrixWorld(true);
    this.body.traverse((o) => {
      if (!o.name.startsWith('wheel')) return;
      o.rotation.order = 'YXZ';
      const size = new THREE.Box3().setFromObject(o).getSize(new THREE.Vector3());
      this.wheels.push({ node: o, front: o.name.includes('front'), radius: Math.max(0.2, size.y / 2) });
    });
    this.root.add(this.body);
  }

  get position() {
    return this.root.position;
  }

  private place() {
    this.root.position.set(this.x, this.world.heightAt(this.x, this.z), this.z);
    this.root.rotation.y = this.r;
  }

  update(dt: number) {
    const k = 1 - Math.exp(-12 * dt);
    const px = this.x;
    const pz = this.z;
    this.x += (this.target.x - this.x) * k;
    this.z += (this.target.z - this.z) * k;
    // Shortest way round the circle.
    const dr = Math.atan2(Math.sin(this.target.r - this.r), Math.cos(this.target.r - this.r));
    this.r += dr * k;
    this.steer += (this.target.w - this.steer) * k;
    this.place();

    const dist = Math.hypot(this.x - px, this.z - pz);
    const moved = Math.sign(Math.sin(this.r) * (this.x - px) + Math.cos(this.r) * (this.z - pz)) * dist;
    this.spin += THREE.MathUtils.clamp(moved, -0.4, 0.4);
    for (const w of this.wheels) {
      w.node.rotation.x = this.spin / w.radius;
      if (w.front) w.node.rotation.y = this.steer;
    }
  }
}

/** All other players currently in the world. */
export class RemoteCars {
  private cars = new Map<string, RemoteCar>();

  constructor(
    private scene: THREE.Scene,
    private world: World,
  ) {}

  get count() {
    return this.cars.size;
  }

  state(s: CarState) {
    // Ignore malformed numbers from the network.
    if (![s.x, s.z, s.r, s.w].every(Number.isFinite)) return;
    const car = this.cars.get(s.id);
    if (car) car.apply(s);
    else {
      const c = new RemoteCar(s, this.world);
      this.cars.set(s.id, c);
      this.scene.add(c.root);
    }
  }

  remove(id: string) {
    const c = this.cars.get(id);
    if (!c) return;
    this.scene.remove(c.root);
    this.cars.delete(id);
  }

  clear() {
    for (const id of [...this.cars.keys()]) this.remove(id);
  }

  /** Smooth movement and drop players who went silent. Calls `drift` for drifting cars. */
  update(dt: number, drift?: (pos: THREE.Vector3) => void) {
    const now = performance.now();
    for (const [id, c] of this.cars) {
      if (now - c.lastSeen > 5000) {
        this.remove(id);
        continue;
      }
      c.update(dt);
      if (c.drifting) drift?.(c.position);
    }
  }
}
