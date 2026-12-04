import * as THREE from 'three';
import { model, type ModelKey } from './assets';
import type { Input } from './input';
import { WORLD, type World } from './world';

/** Tuning. Units are roughly metres / seconds; the car is ~2.6 m long. */
const T = {
  maxSpeed: 34,
  accel: 30,
  brake: 45,
  reverseMax: 11,
  reverseAccel: 18,
  rolling: 2.5,
  grip: 9, // lateral velocity decay per second when gripping
  driftGrip: 1.15, // ...and when drifting
  steer: 2.5, // max yaw rate rad/s
  driftSteer: 1.75, // yaw multiplier while drifting
  gravity: 30,
  radius: 1.25,
};

export interface CarEvents {
  landed?: (impact: number) => void;
  hit?: (impact: number, tag?: string) => void;
  /** A prop got knocked over. */
  knock?: () => void;
}

/** Car models you can drive, with their fitted length. */
export const CAR_SIZES: Partial<Record<ModelKey, number>> = {
  'car/sedan': 2.7,
  'car/race': 2.7,
  'car/taxi': 2.7,
  'car/police': 2.7,
  'car/sedan-sports': 2.7,
  'car/suv': 2.9,
  'car/van': 3.0,
  'car/delivery': 3.1,
  'car/ambulance': 3.3,
  'car/truck': 3.4,
  'car/garbage-truck': 3.4,
  'car/firetruck': 3.6,
  'car/tractor': 2.6,
  'car/truck-flat': 3.4,
  'train/train-electric-bullet-a': 3.4,
};

/**
 * Per-model handling: top speed and acceleration multipliers, and optionally
 * a grip multiplier that applies on asphalt only.
 */
const HANDLING: Partial<Record<ModelKey, { speed: number; accel: number; roadGrip?: number }>> = {
  'car/race': { speed: 1.35, accel: 1.4 },
  // A hair quicker than the race car.
  'train/train-electric-bullet-a': { speed: 1.42, accel: 1.45 },
  // Like driving on soap: barely any sideways grip on the road, normal on grass.
  'car/truck-flat': { speed: 1.15, accel: 1.15, roadGrip: 0.12 },
  'car/sedan-sports': { speed: 1.1, accel: 1.1 },
  'car/tractor': { speed: 0.6, accel: 0.7 },
  'car/firetruck': { speed: 0.9, accel: 0.85 },
  'car/garbage-truck': { speed: 0.9, accel: 0.85 },
};

export class Car {
  root = new THREE.Group();
  private tilt = new THREE.Group();
  private body: THREE.Object3D = new THREE.Group();
  /** Current model, broadcast to other players. */
  key: ModelKey = 'car/sedan';
  /** Front wheel steering angle (rad), broadcast to other players. */
  steerAngle = 0;
  private length = 2.7;
  private wheels: { node: THREE.Object3D; front: boolean; radius: number; angle: number }[] = [];
  /** Top speed and acceleration for the current model. */
  maxSpeed = T.maxSpeed;
  private accel = T.accel;
  private roadGrip = 1;

  x = 0;
  z = 0;
  y = 0;
  vx = 0;
  vz = 0;
  vy = 0;
  heading = Math.PI;
  yawRate = 0;
  grounded = true;
  /** 0..1 smoothed drift amount. */
  drift = 0;
  /** Lateral (sideways) speed, for effects. */
  slip = 0;
  forwardSpeed = 0;
  airTime = 0;

  private groundVy = 0;
  private pitch = 0;
  private roll = 0;
  private prevVF = 0;

  constructor(private world: World, private events: CarEvents = {}, key: ModelKey = 'car/sedan') {
    this.root.add(this.tilt);
    this.setModel(key);
    this.reset();
  }

  setModel(key: ModelKey) {
    this.tilt.remove(this.body);
    this.key = key;
    this.length = CAR_SIZES[key] ?? 2.7;
    this.body = model(key, { size: this.length });
    const h = HANDLING[key] ?? { speed: 1, accel: 1 };
    this.maxSpeed = T.maxSpeed * h.speed;
    this.accel = T.accel * h.accel;
    this.roadGrip = h.roadGrip ?? 1;
    this.wheels = [];
    this.body.updateMatrixWorld(true);
    this.body.traverse((o) => {
      if (o.name.startsWith('wheel')) {
        o.rotation.order = 'YXZ';
        // Real radius in metres, so big wheels turn slower than small ones.
        const size = new THREE.Box3().setFromObject(o).getSize(new THREE.Vector3());
        const radius = Math.max(0.2, size.y / 2);
        this.wheels.push({ node: o, front: o.name.includes('front'), radius, angle: 0 });
      }
    });
    this.tilt.add(this.body);
  }

  get speed() {
    return Math.hypot(this.vx, this.vz);
  }

  reset(pose?: { x: number; z: number; heading: number }) {
    const s = pose ?? this.world.spawn;
    this.x = s.x;
    this.z = s.z;
    this.y = 0;
    this.vx = this.vz = this.vy = 0;
    this.heading = s.heading;
    this.yawRate = 0;
    this.drift = 0;
    this.grounded = true;
  }

  update(dt: number, input: Input) {
    const h = this.heading;
    const fx = Math.sin(h);
    const fz = Math.cos(h);
    const rx = Math.cos(h);
    const rz = -Math.sin(h);
    let vF = this.vx * fx + this.vz * fz;
    let vR = this.vx * rx + this.vz * rz;
    const speed = this.speed;

    // --- drift state (smoothed so it eases in and out) ---
    let target = 0;
    if (input.drift && speed > 5) target = 1;
    else if (this.drift > 0.25 && Math.abs(vR) > 2.5 && (Math.abs(input.steer) > 0.2 || input.throttle)) target = 0.75;
    // Power slide: full lock at speed with throttle kicks the tail out.
    if (Math.abs(input.steer) > 0.9 && input.throttle && speed > 24) target = Math.max(target, 0.55);
    const rate = target > this.drift ? 7 : 2.2;
    this.drift += (target - this.drift) * Math.min(1, dt * rate);

    if (this.grounded) {
      // --- longitudinal ---
      if (input.throttle) {
        const a = this.accel * (1 - 0.25 * this.drift) * (vF < 0 ? 1.6 : 1);
        vF += a * dt;
      }
      if (input.brake) {
        if (vF > 0.5) vF -= T.brake * dt;
        else vF = Math.max(-T.reverseMax, vF - T.reverseAccel * dt);
      }
      if (input.drift) vF -= Math.sign(vF) * Math.min(Math.abs(vF), 4 * dt); // handbrake drag
      const onGrass = this.world.surfaceAt(this.x, this.z) === 'grass';
      const top = onGrass ? Math.min(24, this.maxSpeed) : this.maxSpeed;
      const drag = (this.accel / (top * top)) * vF * Math.abs(vF);
      vF -= drag * dt;
      if (!input.throttle && !input.brake) vF -= Math.sign(vF) * Math.min(Math.abs(vF), T.rolling * dt);

      // --- lateral grip: the core of the drift feel ---
      const grip = (T.grip + (T.driftGrip - T.grip) * this.drift) * (onGrass ? 1 : this.roadGrip);
      const before = vR;
      vR *= Math.exp(-grip * dt);
      // Feed some lost sideways speed back into forward speed so drifts carry momentum.
      vF += Math.sign(vF || 1) * Math.abs(before - vR) * 0.45 * this.drift;

      // --- steering ---
      const sf = Math.min(1, Math.abs(vF) / 6);
      const dir = Math.abs(vF) < 0.1 ? 0 : Math.sign(vF);
      const highSpeedDamp = 1 - 0.3 * Math.min(1, speed / this.maxSpeed);
      const yawTarget = input.steer * T.steer * sf * dir * highSpeedDamp * (1 + (T.driftSteer - 1) * this.drift);
      this.yawRate += (yawTarget - this.yawRate) * Math.min(1, dt * (this.drift > 0.3 ? 5 : 10));
    } else {
      // A little air control, no traction.
      this.yawRate += (input.steer * 1.2 - this.yawRate) * Math.min(1, dt * 1.5);
      vF *= Math.exp(-0.05 * dt);
    }

    this.heading += this.yawRate * dt;
    // Recompose with the *old* basis: velocity stays put while the body rotates -> slip angle.
    this.vx = fx * vF + rx * vR;
    this.vz = fz * vF + rz * vR;
    this.slip = vR;
    this.forwardSpeed = vF;

    // --- integrate position ---
    const ox = this.x;
    const oz = this.z;
    this.x += this.vx * dt;
    this.z += this.vz * dt;

    // --- height / jumps ---
    const g = this.world.heightAt(this.x, this.z);
    if (g - this.y > 0.6) {
      // Ran into the side/back of a ramp: treat as a wall.
      this.x = ox;
      this.z = oz;
      this.vx *= -0.3;
      this.vz *= -0.3;
      this.events.hit?.(speed);
    } else if (this.grounded) {
      const drop = this.y - g;
      if (drop > 0.08 + speed * dt * 0.35 || (drop > 0.02 && this.groundVy > 1.5)) {
        // Left the lip of a ramp: keep the vertical speed we had going up.
        this.grounded = false;
        this.vy = Math.max(this.groundVy, 0) * 1.05 + 1;
        this.airTime = 0;
      } else {
        this.groundVy = this.groundVy * 0.5 + ((g - this.y) / dt) * 0.5;
        this.y = g;
      }
    }
    if (!this.grounded) {
      this.airTime += dt;
      this.vy -= T.gravity * dt;
      this.y += this.vy * dt;
      const g2 = this.world.heightAt(this.x, this.z);
      if (this.y <= g2) {
        const impact = -this.vy;
        this.y = g2;
        this.vy = 0;
        this.groundVy = 0;
        this.grounded = true;
        if (impact > 4) this.events.landed?.(impact);
      }
    }

    this.collide(dt);
    this.updateVisual(dt, input, vF);
  }

  private collide(dt: number) {
    const w = this.world;
    const r = T.radius;
    // World edge
    const lo = [WORLD.minX + r, WORLD.minZ + r];
    const hi = [WORLD.maxX - r, WORLD.maxZ - r];
    if (this.x < lo[0] || this.x > hi[0]) {
      this.x = Math.max(lo[0], Math.min(hi[0], this.x));
      this.vx *= -0.4;
    }
    if (this.z < lo[1] || this.z > hi[1]) {
      this.z = Math.max(lo[1], Math.min(hi[1], this.z));
      this.vz *= -0.4;
    }
    // Static colliders
    for (const c of w.near(this.x, this.z)) {
      if (this.y > c.h) continue; // jumped over it
      let nx = 0;
      let nz = 0;
      let pen = 0;
      if (c.kind === 'circle') {
        const dx = this.x - c.x;
        const dz = this.z - c.z;
        const dist = Math.hypot(dx, dz);
        if (dist >= c.r + r || dist < 1e-4) continue;
        nx = dx / dist;
        nz = dz / dist;
        pen = c.r + r - dist;
      } else {
        const s = Math.sin(c.rot);
        const co = Math.cos(c.rot);
        const dx = this.x - c.x;
        const dz = this.z - c.z;
        // world -> local (inverse of rotation.y)
        const lx = dx * co - dz * s;
        const lz = dx * s + dz * co;
        const cx = Math.max(-c.hw, Math.min(c.hw, lx));
        const cz = Math.max(-c.hd, Math.min(c.hd, lz));
        let ddx = lx - cx;
        let ddz = lz - cz;
        let dist = Math.hypot(ddx, ddz);
        if (dist >= r) continue;
        if (dist < 1e-4) {
          // centre inside the box: push out along the shallowest axis
          const px = c.hw - Math.abs(lx);
          const pz = c.hd - Math.abs(lz);
          if (px < pz) { ddx = Math.sign(lx) || 1; ddz = 0; pen = px + r; }
          else { ddx = 0; ddz = Math.sign(lz) || 1; pen = pz + r; }
          dist = 1;
        } else pen = r - dist;
        const lnx = ddx / dist;
        const lnz = ddz / dist;
        // local -> world
        nx = lnx * co + lnz * s;
        nz = -lnx * s + lnz * co;
      }
      this.x += nx * pen;
      this.z += nz * pen;
      const vn = this.vx * nx + this.vz * nz;
      if (vn < 0) {
        this.vx -= 1.35 * vn * nx;
        this.vz -= 1.35 * vn * nz;
        this.vx *= 0.85;
        this.vz *= 0.85;
        if (-vn > 6) this.events.hit?.(-vn, c.tag);
      }
    }
    // Knockable props
    for (const p of w.props) {
      if (this.y > p.y + p.h) continue;
      const dx = p.x - this.x;
      const dz = p.z - this.z;
      if (Math.abs(dx) > 4 || Math.abs(dz) > 4) continue;
      const dist = Math.hypot(dx, dz);
      if (dist >= p.r + r || dist < 1e-4) continue;
      const nx = dx / dist;
      const nz = dz / dist;
      const rel = this.vx * nx + this.vz * nz - (p.vx * nx + p.vz * nz);
      p.x = this.x + nx * (p.r + r);
      p.z = this.z + nz * (p.r + r);
      if (rel > 0) {
        const k = 1.6 / (1 + p.mass);
        p.vx += nx * rel * k * 1.2 + this.vx * 0.3;
        p.vz += nz * rel * k * 1.2 + this.vz * 0.3;
        p.vy += Math.min(9, rel * 0.35 / p.mass);
        p.spin.set((Math.random() - 0.5) * rel, (Math.random() - 0.5) * rel, (Math.random() - 0.5) * rel);
        if (!p.awake && rel > 3) this.events.knock?.();
        p.awake = true;
        // car loses a little speed depending on prop mass
        const loss = Math.min(0.25, p.mass * 0.06);
        this.vx *= 1 - loss;
        this.vz *= 1 - loss;
      }
    }
    void dt;
  }

  private updateVisual(dt: number, input: Input, vF: number) {
    this.root.position.set(this.x, this.y, this.z);
    this.root.rotation.y = this.heading;

    // Pitch: follow ground slope, nose-up/down in the air, squat on throttle.
    const fx = Math.sin(this.heading);
    const fz = Math.cos(this.heading);
    let targetPitch: number;
    if (this.grounded) {
      const hf = this.world.heightAt(this.x + fx * 1.2, this.z + fz * 1.2);
      const hb = this.world.heightAt(this.x - fx * 1.2, this.z - fz * 1.2);
      targetPitch = -Math.atan2(hf - hb, 2.4);
      const accel = (vF - this.prevVF) / Math.max(dt, 1e-3);
      targetPitch += THREE.MathUtils.clamp(accel * 0.004, -0.06, 0.06);
    } else {
      targetPitch = -Math.atan2(this.vy, Math.max(8, Math.abs(vF))) * 0.7;
    }
    this.prevVF = vF;
    this.pitch += (targetPitch - this.pitch) * Math.min(1, dt * (this.grounded ? 12 : 3));
    const targetRoll = THREE.MathUtils.clamp(-this.yawRate * vF * 0.006 + this.slip * 0.004, -0.12, 0.12);
    this.roll += (targetRoll - this.roll) * Math.min(1, dt * 6);
    this.tilt.rotation.set(this.pitch, 0, this.roll);

    // Wheels
    const steerAngle = input.steer * 0.5 + (this.drift > 0.3 ? -Math.sign(this.slip) * 0.25 * this.drift : 0);
    this.steerAngle = steerAngle;
    for (const w of this.wheels) {
      // Each wheel turns by its own radius, capped per step so big blocky
      // tyres (the tractor) don't strobe, which read as the screen shaking.
      w.angle += THREE.MathUtils.clamp((vF * dt) / w.radius, -0.22, 0.22);
      w.node.rotation.x = w.angle;
      if (w.front) w.node.rotation.y = steerAngle;
    }
  }

  /** World positions of the rear wheels (for skid marks / smoke). */
  rearWheels(): [THREE.Vector3, THREE.Vector3] {
    const fx = Math.sin(this.heading);
    const fz = Math.cos(this.heading);
    const rx = Math.cos(this.heading);
    const rz = -Math.sin(this.heading);
    const back = -0.35 * this.length;
    const side = 0.23 * this.length;
    return [
      new THREE.Vector3(this.x + fx * back + rx * side, this.y, this.z + fz * back + rz * side),
      new THREE.Vector3(this.x + fx * back - rx * side, this.y, this.z + fz * back - rz * side),
    ];
  }
}
