import * as THREE from 'three';
import { model, type ModelKey } from './assets';
import { CARS, type Achievements } from './achievements';
import { lang, t } from './i18n';

const $ = (id: string) => document.getElementById(id)!;

/** Renders a small picture of each car once; locked ones as black silhouettes. */
function thumbnails(achievements: Achievements): Map<ModelKey, HTMLCanvasElement> {
  const out = new Map<ModelKey, HTMLCanvasElement>();
  const W = 240;
  const H = 160;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(1);
  renderer.setSize(W, H);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight('#ffffff', '#8899aa', 1.6));
  const sun = new THREE.DirectionalLight('#fff3dc', 2.2);
  sun.position.set(-3, 5, 4);
  scene.add(sun);
  const camera = new THREE.PerspectiveCamera(30, W / H, 0.1, 50);
  camera.position.set(4.2, 2.8, 5.2);
  camera.lookAt(0, 0.55, 0);
  const black = new THREE.MeshBasicMaterial({ color: '#1b1e28' });
  for (const key of CARS) {
    const m = model(key, { size: 3 });
    m.rotation.y = 0.5;
    scene.add(m);
    scene.overrideMaterial = achievements.has(key) ? null : black;
    renderer.render(scene, camera);
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    c.getContext('2d')!.drawImage(renderer.domElement, 0, 0);
    out.set(key, c);
    scene.remove(m);
  }
  renderer.dispose();
  renderer.forceContextLoss();
  return out;
}

export class Garage {
  onPick?: (car: ModelKey) => void;
  onClose?: () => void;

  constructor(private achievements: Achievements) {
    $('garage-close').addEventListener('click', () => this.close());
    $('garage').addEventListener('click', (e) => {
      if (e.target === $('garage')) this.close();
    });
  }

  get isOpen() {
    return !$('garage').hidden;
  }

  open() {
    const a = this.achievements;
    const thumbs = thumbnails(a);
    const owned = CARS.filter((c) => a.has(c)).length;
    $('garage-count').textContent = t('garageCount', { n: owned, total: CARS.length });
    const current = a.car;
    const grid = $('garage-cars');
    grid.replaceChildren(
      ...CARS.map((key) => {
        const li = document.createElement('li');
        const have = a.has(key);
        li.className = have ? 'car' : 'car locked';
        const btn = document.createElement('button');
        btn.disabled = !have;
        btn.setAttribute('aria-pressed', String(key === current));
        btn.append(thumbs.get(key)!);
        const name = document.createElement('span');
        name.className = 'car-name';
        const ach = a.achievementFor(key);
        // Locked cars show their achievement's name too: it's the hint for the hunt.
        name.textContent = ach ? ach.name[lang] : 'Sedan';
        btn.append(name);
        const state = document.createElement('span');
        state.className = 'car-state';
        state.textContent = have ? (key === current ? t('chosen') : t('choose')) : `🔒 ${t('locked')}`;
        btn.append(state);
        btn.addEventListener('click', () => {
          a.car = key;
          this.onPick?.(key);
          this.close();
        });
        li.append(btn);
        return li;
      }),
    );
    $('garage').hidden = false;
    (grid.querySelector('button[aria-pressed="true"]') as HTMLElement | null)?.focus();
  }

  close() {
    if (!this.isOpen) return;
    $('garage').hidden = true;
    this.onClose?.();
  }
}
