import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

/** Kenney models (CC0) shipped in /public/models. Key = path without extension. */
export const MODEL_KEYS = [
  'car/race', 'car/sedan', 'car/sedan-sports', 'car/taxi', 'car/police', 'car/suv', 'car/van', 'car/truck',
  'car/ambulance', 'car/firetruck', 'car/garbage-truck', 'car/tractor', 'car/delivery',
  'car/cone', 'car/cone-flat', 'car/box', 'car/debris-tire',
  'toy/tree', 'toy/tree-pine', 'toy/item-box', 'toy/item-coin-gold', 'toy/gate-finish',
  'racing/treeLarge', 'racing/treeSmall', 'racing/tent', 'racing/tentClosed', 'racing/tentLong',
  'racing/barrierRed', 'racing/barrierWhite', 'racing/billboard', 'racing/grandStand', 'racing/grandStandCovered',
  'racing/pitsGarage', 'racing/bannerTowerRed', 'racing/bannerTowerGreen', 'racing/lightPostModern',
  'racing/flagCheckers', 'racing/flagRed', 'racing/flagGreen', 'racing/pylon', 'racing/overheadLights',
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
