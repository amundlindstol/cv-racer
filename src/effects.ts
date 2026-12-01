import * as THREE from 'three';

/** Skid marks as a ring buffer of flat instanced quads. */
export class SkidMarks {
  mesh: THREE.InstancedMesh;
  private i = 0;
  private dummy = new THREE.Object3D();
  private last: (THREE.Vector3 | null)[] = [null, null];

  constructor(private max = 4000) {
    const geo = new THREE.PlaneGeometry(0.34, 1);
    const mat = new THREE.MeshBasicMaterial({
      color: 0x1a1a1a,
      transparent: true,
      opacity: 0.32,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    });
    this.mesh = new THREE.InstancedMesh(geo, mat, max);
    this.mesh.frustumCulled = false;
    this.dummy.scale.set(0, 0, 0);
    this.dummy.updateMatrix();
    for (let k = 0; k < max; k++) this.mesh.setMatrixAt(k, this.dummy.matrix);
    this.dummy.rotation.order = 'YXZ';
  }

  /** Call every frame per wheel; `on` false breaks the trail. */
  add(wheel: 0 | 1, p: THREE.Vector3, groundY: number, on: boolean) {
    const prev = this.last[wheel];
    if (!on) {
      this.last[wheel] = null;
      return;
    }
    if (!prev) {
      this.last[wheel] = p.clone();
      return;
    }
    const dx = p.x - prev.x;
    const dz = p.z - prev.z;
    const len = Math.hypot(dx, dz);
    if (len < 0.25) return;
    this.dummy.position.set((p.x + prev.x) / 2, groundY + 0.025, (p.z + prev.z) / 2);
    this.dummy.rotation.set(-Math.PI / 2, Math.atan2(dx, dz), 0);
    this.dummy.scale.set(1, len + 0.05, 1);
    this.dummy.updateMatrix();
    this.mesh.setMatrixAt(this.i, this.dummy.matrix);
    this.mesh.instanceMatrix.needsUpdate = true;
    this.i = (this.i + 1) % this.max;
    this.last[wheel] = p.clone();
  }
}

function puffTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d')!;
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.5, 'rgba(255,255,255,0.6)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

interface Puff {
  sprite: THREE.Sprite;
  life: number;
  max: number;
  vel: THREE.Vector3;
  grow: number;
}

/** Tyre smoke and landing dust. */
export class Smoke {
  group = new THREE.Group();
  private puffs: Puff[] = [];
  private next = 0;

  constructor(count = 160) {
    const tex = puffTexture();
    for (let i = 0; i < count; i++) {
      const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0 }));
      sprite.visible = false;
      this.group.add(sprite);
      this.puffs.push({ sprite, life: 0, max: 1, vel: new THREE.Vector3(), grow: 1 });
    }
  }

  emit(pos: THREE.Vector3, opts: { color?: number; size?: number; life?: number; vel?: THREE.Vector3; grow?: number } = {}) {
    const p = this.puffs[this.next];
    this.next = (this.next + 1) % this.puffs.length;
    p.sprite.visible = true;
    p.sprite.position.copy(pos);
    p.sprite.scale.setScalar(opts.size ?? 0.8);
    (p.sprite.material as THREE.SpriteMaterial).color.set(opts.color ?? 0xf2f2f2);
    p.max = p.life = opts.life ?? 0.9;
    p.grow = opts.grow ?? 2.2;
    p.vel.copy(opts.vel ?? new THREE.Vector3((Math.random() - 0.5) * 0.8, 0.8 + Math.random() * 0.6, (Math.random() - 0.5) * 0.8));
  }

  burst(pos: THREE.Vector3, n: number, color = 0xd9c9a8) {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      this.emit(pos.clone().add(new THREE.Vector3(Math.cos(a) * 0.8, 0.2, Math.sin(a) * 0.8)), {
        color,
        size: 1.1,
        life: 0.8,
        grow: 2.5,
        vel: new THREE.Vector3(Math.cos(a) * 4, 0.8, Math.sin(a) * 4),
      });
    }
  }

  update(dt: number) {
    for (const p of this.puffs) {
      if (!p.sprite.visible) continue;
      p.life -= dt;
      if (p.life <= 0) {
        p.sprite.visible = false;
        continue;
      }
      const t = 1 - p.life / p.max;
      p.sprite.position.addScaledVector(p.vel, dt);
      p.vel.multiplyScalar(Math.exp(-2 * dt));
      p.sprite.scale.multiplyScalar(1 + p.grow * dt * (1 - t));
      (p.sprite.material as THREE.SpriteMaterial).opacity = 0.55 * (1 - t);
    }
  }
}
