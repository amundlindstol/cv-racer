import * as THREE from 'three';
import './style.css';
import { loadModels } from './assets';
import { Car } from './car';
import { loadProjects } from './data/projects';
import { SkidMarks, Smoke } from './effects';
import { Input } from './input';
import { UI } from './ui';
import { World, WORLD } from './world';
import { Zone } from './zones';

const STORAGE_KEY = 'cv-drive:discovered';

function readDiscovered(): Set<string> {
  try {
    return new Set(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]'));
  } catch {
    return new Set();
  }
}
function saveDiscovered(s: Set<string>) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...s]));
  } catch {
    /* private mode etc. */
  }
}

async function main() {
  const canvas = document.getElementById('scene') as HTMLCanvasElement;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const sky = new THREE.Color('#a7dcf5');
  scene.background = sky;
  scene.fog = new THREE.Fog(sky, 110, 230);

  const camera = new THREE.PerspectiveCamera(34, window.innerWidth / window.innerHeight, 0.5, 600);

  scene.add(new THREE.HemisphereLight('#dff3ff', '#6d8f4e', 1.25));
  const sun = new THREE.DirectionalLight('#fff3dc', 2.4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  const sc = sun.shadow.camera;
  sc.left = -45;
  sc.right = 45;
  sc.top = 45;
  sc.bottom = -45;
  sc.near = 1;
  sc.far = 160;
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.03;
  scene.add(sun, sun.target);
  const sunOffset = new THREE.Vector3(-30, 60, 25);

  const input = new Input();

  // Load data + models in parallel; the intro card shows progress.
  const projectsPromise = loadProjects();
  const progressEl = document.getElementById('loader-bar');
  await Promise.all([
    loadModels((p) => {
      if (progressEl) progressEl.style.width = `${Math.round(p * 100)}%`;
    }),
    projectsPromise,
    document.fonts?.ready,
  ]);
  const projects = await projectsPromise;
  const ui = new UI(projects);
  ui.setProgress(1);

  const world = new World(projects);
  scene.add(world.group);

  const skids = new SkidMarks();
  scene.add(skids.mesh);
  const smoke = new Smoke();
  scene.add(smoke.group);

  let shake = 0;
  const car = new Car(world, {
    landed: (impact) => {
      shake = Math.min(1, impact / 18);
      smoke.burst(new THREE.Vector3(car.x, car.y, car.z), 10);
    },
    hit: (impact) => {
      shake = Math.max(shake, Math.min(0.6, impact / 30));
    },
  });
  scene.add(car.root);

  const discovered = readDiscovered();
  const zones = world.zones.map((spot) => {
    const z = new Zone(spot);
    z.setDiscovered(discovered.has(spot.project.slug));
    scene.add(z.group);
    return z;
  });
  const updateCounter = () => ui.setCounter(zones.filter((z) => discovered.has(z.spot.project.slug)).length, zones.length);
  updateCounter();

  // Camera: fixed angle, follows position only (never rotates with the car).
  const camOffset = new THREE.Vector3(0, 40, 30);
  const camTarget = new THREE.Vector3(car.x, 0, car.z);
  camera.position.copy(camTarget).add(camOffset);
  camera.lookAt(camTarget);

  // --- UI wiring ---
  let playing = false;
  let paused = false;
  let dismissedSlug: string | null = null;
  ui.onListOpen = () => (paused = true);
  ui.onListClose = () => {
    paused = false;
    canvas.focus();
  };
  ui.onPanelClose = () => (dismissedSlug = ui.currentSlug ?? dismissedSlug);
  const start = () => {
    playing = true;
    input.enabled = true;
    ui.startGame();
    ui.toast('Find all the glowing spots!');
  };
  ui.ready(start, () => ui.openList(discovered));
  document.getElementById('reset')!.addEventListener('click', () => car.reset());
  document.getElementById('open-list')!.addEventListener('click', () => ui.openList(discovered));

  const isTouch = matchMedia('(pointer: coarse)').matches;
  if (isTouch) {
    document.body.classList.add('touch');
    const touch = document.getElementById('touch')!;
    touch.querySelectorAll<HTMLElement>('[data-touch]').forEach((b) => input.bindTouch(b, b.dataset.touch as 'left'));
    const showTouch = () => (touch.hidden = false);
    document.getElementById('start')!.addEventListener('click', showTouch);
  }

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  // --- loop ---
  const clock = new THREE.Clock();
  const STEP = 1 / 120;
  let acc = 0;
  let t = 0;
  let driftScore = 0;
  let driftHold = 0;
  let best = 0;
  let wasAir = false;

  const tick = () => {
    const dt = Math.min(clock.getDelta(), 0.1);
    t += dt;
    if (!paused) {
      input.update(dt);
      if (input.consume('KeyR')) car.reset();
      if (input.consume('Escape')) {
        dismissedSlug = ui.currentSlug;
        ui.hideProject();
      }

      acc += dt;
      while (acc >= STEP) {
        car.update(STEP, input);
        world.updateProps(STEP);
        acc -= STEP;
      }

      // --- effects ---
      const drifting = car.grounded && car.drift > 0.35 && Math.abs(car.slip) > 2.2 && car.speed > 6;
      const wheels = car.rearWheels();
      wheels.forEach((w, i) => {
        skids.add(i as 0 | 1, w, world.heightAt(w.x, w.z), drifting);
        if (drifting && Math.random() < 0.6) smoke.emit(w.clone().setY(w.y + 0.3), { size: 0.7 + Math.random() * 0.4 });
      });
      smoke.update(dt);

      // Drift score
      if (drifting && playing) {
        driftScore += Math.abs(car.slip) * car.speed * dt * 0.6;
        driftHold = 0.6;
      } else if (driftHold > 0) {
        driftHold -= dt;
        if (driftHold <= 0) {
          if (driftScore > 150 && driftScore > best) {
            best = driftScore;
            ui.toast(`New best drift: ${Math.floor(best)}`);
          }
          driftScore = 0;
        }
      }
      ui.drift(driftScore > 25 ? driftScore : null);

      if (!car.grounded && car.airTime > 0.6 && !wasAir) {
        wasAir = true;
        ui.toast('Big air! 🚀', 1200);
      }
      if (car.grounded) wasAir = false;

      // --- zones ---
      let inside: Zone | null = null;
      for (const z of zones) {
        z.active = Math.hypot(car.x - z.spot.x, car.z - z.spot.z) < WORLD.zoneR;
        if (z.active) inside = z;
        z.update(dt);
      }
      if (inside) {
        const p = inside.spot.project;
        if (!discovered.has(p.slug)) {
          discovered.add(p.slug);
          saveDiscovered(discovered);
          inside.setDiscovered(true);
          updateCounter();
          const n = discovered.size;
          ui.toast(n >= zones.length ? 'All projects found — thanks for driving by! 🏁' : `Project found! ${n} / ${zones.length}`);
        }
        if (dismissedSlug !== p.slug) ui.showProject(p, inside.spot.index);
      } else {
        dismissedSlug = null;
        if (ui.currentSlug) ui.hideProject();
      }
    }

    // --- camera ---
    const speedK = Math.min(1, car.speed / 34);
    const look = new THREE.Vector3(car.x + car.vx * 0.32, car.y * 0.5, car.z + car.vz * 0.32);
    camTarget.lerp(look, 1 - Math.exp(-4 * dt));
    const zoom = 1 + speedK * 0.22 + (car.grounded ? 0 : 0.08);
    const desired = camTarget.clone().addScaledVector(camOffset, zoom);
    camera.position.lerp(desired, 1 - Math.exp(-6 * dt));
    if (shake > 0) {
      camera.position.x += (Math.random() - 0.5) * shake * 0.8;
      camera.position.y += (Math.random() - 0.5) * shake * 0.8;
      shake = Math.max(0, shake - dt * 2.5);
    }
    camera.lookAt(camTarget);

    sun.position.copy(camTarget).add(sunOffset);
    sun.target.position.copy(camTarget);

    if (playing) ui.drawMinimap(world, car, discovered, t);
    renderer.render(scene, camera);
    requestAnimationFrame(tick);
  };
  tick();
}

main().catch((err) => {
  console.error(err);
  const start = document.getElementById('start');
  if (start) start.textContent = 'Something went wrong — see the project list';
});
