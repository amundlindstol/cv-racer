import * as THREE from 'three';
import { model } from './assets';
import type { Project } from './data/projects';
import { formatDuration } from './i18n';
import { WORLD, type ZoneSpot } from './world';

const FONT = '"Bricolage Grotesque", system-ui, sans-serif';
const GOLD = '#f5b301';

/** Fit `text` into `max` px, shrinking the font down to `min` and then cutting it short. */
function fitText(g: CanvasRenderingContext2D, text: string, weight: number, size: number, min: number, max: number) {
  g.font = `${weight} ${size}px ${FONT}`;
  while (g.measureText(text).width > max && size > min) {
    size -= 2;
    g.font = `${weight} ${size}px ${FONT}`;
  }
  while (g.measureText(text).width > max && text.length > 4) text = text.slice(0, -2) + '…';
  return text;
}

/**
 * The label over a pit stop: start year in the coloured badge, the project
 * name, and how long it ran underneath. Featured projects get a gold frame
 * and a star. Hobby projects have no dates: just a tool badge and the name.
 */
export function pitTexture(p: Project) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 176;
  const g = c.getContext('2d')!;
  const r = 28;
  const bg = 'rgba(20,22,30,0.9)';
  g.fillStyle = bg;
  g.beginPath();
  g.roundRect(6, 6, 500, 136, r);
  g.fill();
  g.fillStyle = p.color;
  g.beginPath();
  g.roundRect(6, 6, 118, 136, [r, 0, 0, r]);
  g.fill();
  if (p.featured) {
    g.strokeStyle = GOLD;
    g.lineWidth = 8;
    g.beginPath();
    g.roundRect(6, 6, 500, 136, r);
    g.stroke();
  }
  g.fillStyle = p.featured ? GOLD : bg;
  g.beginPath();
  g.moveTo(232, 140);
  g.lineTo(280, 140);
  g.lineTo(256, 168);
  g.fill();
  g.textBaseline = 'middle';
  g.textAlign = 'center';
  g.fillStyle = '#141620';
  g.font = `800 40px ${FONT}`;
  if (!p.from) g.font = `800 60px ${FONT}`;
  g.fillText(p.from?.slice(0, 4) ?? '🛠️', 65, 76);
  g.textAlign = 'left';
  const title = (p.featured ? '★ ' : '') + p.title;
  g.fillStyle = p.featured ? GOLD : '#ffffff';
  g.fillText(fitText(g, title, 700, 42, 22, 352), 142, p.from ? 56 : 76);
  if (p.from) {
    g.fillStyle = '#c9ccd6';
    g.fillText(fitText(g, formatDuration(p.from, p.to), 600, 28, 18, 352), 142, 104);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** A floating label: coloured badge on the left, text on the right. */
export function signTexture(label: string, badge: string, color: string) {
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
  g.font = '800 60px "Bricolage Grotesque", system-ui, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(badge, 50, 72);
  g.fillStyle = '#ffffff';
  g.textAlign = 'left';
  let size = 46;
  g.font = `700 ${size}px "Bricolage Grotesque", system-ui, sans-serif`;
  while (g.measureText(label).width > 380 && size > 22) {
    size -= 2;
    g.font = `700 ${size}px "Bricolage Grotesque", system-ui, sans-serif`;
  }
  let text = label;
  while (g.measureText(text).width > 380 && text.length > 4) text = text.slice(0, -2) + '…';
  g.fillText(text, 116, 72);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** A glowing ring you drive into. Project zones and the garage use it. */
export class Zone {
  group = new THREE.Group();
  sign: THREE.Sprite;
  private ring: THREE.Mesh;
  private beam: THREE.Mesh;
  private coin: THREE.Object3D | null = null;
  private signY: number;
  active = false;
  discovered = false;
  private t = Math.random() * 10;

  constructor(
    public spot: ZoneSpot | null,
    x: number,
    z: number,
    private color: string,
    label: string,
    badge: string,
    opts: { minor?: boolean; radius?: number; coin?: boolean } = {},
  ) {
    const minor = !!opts.minor;
    const R = opts.radius ?? WORLD.zoneR;
    const c = new THREE.Color(color);
    this.group.position.set(x, 0, z);

    this.ring = new THREE.Mesh(
      new THREE.RingGeometry(R - 0.6, R, 64),
      new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.9, depthWrite: false }),
    );
    this.ring.rotation.x = -Math.PI / 2;
    this.ring.position.y = 0.06;
    this.group.add(this.ring);

    const fill = new THREE.Mesh(
      new THREE.CircleGeometry(R - 0.6, 48),
      new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.18, depthWrite: false }),
    );
    fill.rotation.x = -Math.PI / 2;
    fill.position.y = 0.05;
    this.group.add(fill);

    const beamH = minor ? 9 : 18;
    this.beam = new THREE.Mesh(
      new THREE.CylinderGeometry(1.4, 2.2, beamH, 24, 1, true),
      new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.18, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }),
    );
    this.beam.position.y = beamH / 2;
    this.beam.userData.minor = minor;
    this.group.add(this.beam);

    if (opts.coin !== false) {
      this.coin = model('toy/item-coin-gold', { height: 1.6 });
      this.coin.position.y = 1.2;
      this.group.add(this.coin);
    }

    this.sign = new THREE.Sprite(new THREE.SpriteMaterial({ map: signTexture(label, badge, color), depthTest: false }));
    const k = minor ? 0.75 : 1;
    this.sign.scale.set(10 * k, 3.125 * k, 1);
    this.signY = minor ? 4.8 : 6.2;
    this.sign.position.y = this.signY;
    this.sign.renderOrder = 10;
    this.group.add(this.sign);
  }

  static forProject(spot: ZoneSpot) {
    const z = new Zone(spot, spot.x, spot.z, spot.project.color, spot.project.title, '', { minor: spot.minor });
    z.setProject(spot.project);
    const k = spot.project.featured ? 1.25 : 1;
    z.sign.scale.set(10 * k, 10 * k * (176 / 512), 1);
    if (spot.project.featured) z.signY += 0.6;
    return z;
  }

  /** (Re-)label with the pit stop sign, e.g. after a language change. */
  setProject(p: Project) {
    if (this.spot) this.spot.project = p;
    const mat = this.sign.material as THREE.SpriteMaterial;
    mat.map?.dispose();
    mat.map = pitTexture(p);
    mat.needsUpdate = true;
  }

  setLabel(label: string, badge: string) {
    const mat = this.sign.material as THREE.SpriteMaterial;
    mat.map?.dispose();
    mat.map = signTexture(label, badge, this.color);
    mat.needsUpdate = true;
  }

  setDiscovered(v: boolean) {
    this.discovered = v;
    if (this.coin) this.coin.visible = !v;
  }

  update(dt: number) {
    this.t += dt;
    const minor = this.beam.userData.minor as boolean;
    const pulse = 0.5 + 0.5 * Math.sin(this.t * (minor ? 1.6 : 3));
    const s = this.active ? 1.08 + pulse * 0.04 : 1 + pulse * 0.03;
    this.ring.scale.setScalar(s);
    (this.beam.material as THREE.MeshBasicMaterial).opacity = (this.active ? 0.32 : minor ? 0.08 : 0.14) + pulse * 0.06;
    if (this.coin) {
      this.coin.rotation.y += dt * 2.2;
      this.coin.position.y = 1.2 + Math.sin(this.t * 2) * 0.25;
    }
    this.sign.position.y = this.signY + Math.sin(this.t * 1.6) * 0.15;
  }
}
