import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

/** Kenney models (CC0) shipped in /public/models. Key = path without extension. */
export const MODEL_KEYS = [
  'car/race', 'car/sedan', 'car/sedan-sports', 'car/taxi', 'car/police', 'car/suv', 'car/van', 'car/truck',
  'car/ambulance', 'car/firetruck', 'car/garbage-truck', 'car/tractor', 'car/delivery', 'car/truck-flat',
  'train/train-electric-bullet-a',
  'car/cone', 'car/cone-flat', 'car/box', 'car/debris-tire',
  'toy/tree', 'toy/tree-pine', 'toy/item-box', 'toy/item-coin-gold', 'toy/gate-finish',
  'racing/treeLarge', 'racing/treeSmall', 'racing/tent', 'racing/tentClosed', 'racing/tentLong',
  'racing/barrierRed', 'racing/barrierWhite', 'racing/billboard', 'racing/grandStand', 'racing/grandStandCovered',
  'racing/pitsGarage', 'racing/bannerTowerRed', 'racing/bannerTowerGreen', 'racing/lightPostModern',
  'racing/flagCheckers', 'racing/flagRed', 'racing/flagGreen', 'racing/pylon', 'racing/overheadLights',
  'racing/pitsGarageClosed', 'racing/rail', 'racing/railDouble', 'racing/lightRed', 'racing/overheadRound',
  'racing/billboardLow', 'racing/flagCheckersSmall', 'racing/radarEquipment', 'racing/tentRoof',
  'racing/lightColored',
] as const;

export type ModelKey = (typeof MODEL_KEYS)[number];

const cache = new Map<string, THREE.Object3D>();

export async function loadModels(onProgress: (p: number) => void): Promise<void> {
  const loader = new GLTFLoader();
  const base = import.meta.env.BASE_URL;
  let done = 0;
  await Promise.all(
    MODEL_KEYS.map(async (key) => {
      try {
        const gltf = await loader.loadAsync(`${base}models/${key}.glb`);
        gltf.scene.traverse((o) => {
          const m = o as THREE.Mesh;
          if (m.isMesh) {
            m.castShadow = true;
            m.receiveShadow = true;
          }
        });
        cache.set(key, gltf.scene);
      } catch (err) {
        console.warn('Failed to load model', key, err);
      }
      done++;
      onProgress(done / MODEL_KEYS.length);
    }),
  );
}

export interface FitOptions {
  /** Target size of the largest horizontal dimension. */
  size?: number;
  /** Target height. */
  height?: number;
  /** Plain uniform scale (applied to raw model). */
  scale?: number;
}

/**
 * Returns a clone of the model, centred on x/z with its base at y=0 and scaled
 * to the requested size. `userData.size` holds the resulting dimensions.
 */
export function model(key: ModelKey, opts: FitOptions = {}): THREE.Group {
  const wrapper = new THREE.Group();
  const src = cache.get(key);
  if (!src) return wrapper;
  const inner = src.clone(true);
  const box = new THREE.Box3().setFromObject(inner);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  let s = opts.scale ?? 1;
  if (opts.height) s = opts.height / size.y;
  else if (opts.size) s = opts.size / Math.max(size.x, size.z);
  inner.scale.multiplyScalar(s);
  inner.position.set(-center.x * s, -box.min.y * s, -center.z * s);
  wrapper.add(inner);
  wrapper.userData.size = size.multiplyScalar(s);
  return wrapper;
}

export interface Placement {
  x: number;
  z: number;
  rot: number;
  /** Target height of this instance. */
  height: number;
  y?: number;
}

/**
 * Many copies of one model as InstancedMeshes, chunked on a grid so
 * off-screen chunks are frustum-culled. Use for forests and tyre walls.
 */
export function instanced(key: ModelKey, items: Placement[], chunk = 80): THREE.Group {
  const out = new THREE.Group();
  const base = model(key, { height: 1 });
  base.updateMatrixWorld(true);
  const parts: THREE.Mesh[] = [];
  base.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) parts.push(o as THREE.Mesh);
  });
  if (!parts.length || !items.length) return out;
  const cells = new Map<string, Placement[]>();
  for (const it of items) {
    const k = `${Math.floor(it.x / chunk)},${Math.floor(it.z / chunk)}`;
    let a = cells.get(k);
    if (!a) cells.set(k, (a = []));
    a.push(it);
  }
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const up = new THREE.Vector3(0, 1, 0);
  const pos = new THREE.Vector3();
  const scl = new THREE.Vector3();
  for (const list of cells.values()) {
    for (const part of parts) {
      const mesh = new THREE.InstancedMesh(part.geometry, part.material, list.length);
      list.forEach((it, i) => {
        q.setFromAxisAngle(up, it.rot);
        m.compose(pos.set(it.x, it.y ?? 0, it.z), q, scl.setScalar(it.height));
        m.multiply(part.matrixWorld);
        mesh.setMatrixAt(i, m);
      });
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.computeBoundingSphere();
      out.add(mesh);
    }
  }
  return out;
}
