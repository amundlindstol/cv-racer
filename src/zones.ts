import * as THREE from 'three';
import { model } from './assets';
import { WORLD, type ZoneSpot } from './world';

function signTexture(title: string, index: number, color: string) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 160;
  const g = c.getContext('2d')!;
  const r = 28;
  g.fillStyle = 'rgba(20,22,30,0.88)';
  g.beginPath();
  g.roundRect(4, 4, 504, 132, r);
  g.fill();
  g.fillStyle = color;
  g.beginPath();
  g.roundRect(4, 4, 92, 132, [r, 0, 0, r]);
  g.fill();
  // little pointer
  g.fillStyle = 'rgba(20,22,30,0.88)';
  g.beginPath();
  g.moveTo(236, 136);
  g.lineTo(276, 136);
  g.lineTo(256, 158);
  g.fill();
  g.fillStyle = '#141620';
  g.font = '800 64px "Bricolage Grotesque", system-ui, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(String(index + 1).padStart(2, '0').slice(-2), 50, 72);
  g.fillStyle = '#ffffff';
  g.textAlign = 'left';
  let size = 46;
  g.font = `700 ${size}px "Bricolage Grotesque", system-ui, sans-serif`;
  while (g.measureText(title).width > 380 && size > 24) {
    size -= 2;
    g.font = `700 ${size}px "Bricolage Grotesque", system-ui, sans-serif`;
  }
  g.fillText(title, 116, 72);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export class Zone {
  group = new THREE.Group();
  sign: THREE.Sprite;
  private ring: THREE.Mesh;
  private beam: THREE.Mesh;
  private coin: THREE.Object3D;
  active = false;
  discovered = false;
  private t = Math.random() * 10;

  constructor(public spot: ZoneSpot) {
    const color = new THREE.Color(spot.project.color ?? '#ff6b35');
    this.group.position.set(spot.x, 0, spot.z);

    this.ring = new THREE.Mesh(
      new THREE.RingGeometry(WORLD.zoneR - 0.6, WORLD.zoneR, 64),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.9, depthWrite: false }),
    );
    this.ring.rotation.x = -Math.PI / 2;
    this.ring.position.y = 0.04;
    this.group.add(this.ring);

    const fill = new THREE.Mesh(
      new THREE.CircleGeometry(WORLD.zoneR - 0.6, 48),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.18, depthWrite: false }),
    );
    fill.rotation.x = -Math.PI / 2;
    fill.position.y = 0.03;
    this.group.add(fill);

    this.beam = new THREE.Mesh(
      new THREE.CylinderGeometry(1.4, 2.2, 18, 24, 1, true),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.18, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }),
    );
    this.beam.position.y = 9;
    this.group.add(this.beam);

    this.coin = model('toy/item-coin-gold', { height: 1.6 });
    this.coin.position.y = 1.2;
    this.group.add(this.coin);

    this.sign = new THREE.Sprite(new THREE.SpriteMaterial({ map: signTexture(spot.project.title, spot.index, spot.project.color ?? '#ff6b35'), depthTest: false }));
    this.sign.scale.set(10, 3.125, 1);
    this.sign.position.y = 6.2;
    this.sign.renderOrder = 10;
    this.group.add(this.sign);
  }

  setDiscovered(v: boolean) {
    this.discovered = v;
    this.coin.visible = !v;
  }

  update(dt: number) {
    this.t += dt;
    const pulse = 0.5 + 0.5 * Math.sin(this.t * 3);
    const s = this.active ? 1.08 + pulse * 0.04 : 1 + pulse * 0.03;
    this.ring.scale.setScalar(s);
    (this.beam.material as THREE.MeshBasicMaterial).opacity = (this.active ? 0.32 : 0.14) + pulse * 0.06;
    this.coin.rotation.y += dt * 2.2;
    this.coin.position.y = 1.2 + Math.sin(this.t * 2) * 0.25;
    this.sign.position.y = 6.2 + Math.sin(this.t * 1.6) * 0.15;
  }
}
