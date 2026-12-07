import * as THREE from 'three';
import './style.css';
import { Achievements, konami } from './achievements';
import { Sound, TRACKS } from './audio';
import { loadModels } from './assets';
import { Car } from './car';
import type { Lang } from './content/types';
import { getProjects } from './data/projects';
import { SkidMarks, Smoke } from './effects';
import { canFullscreen, iosBrowser, isFullscreen, onFullscreenChange, setFullscreen } from './fullscreen';
import { Garage } from './garage';
import { applyStatic, formatTime, lang, onLangChange, setLang, t } from './i18n';
import { Input } from './input';
import { Multiplayer } from './net';
import { setupMultiplayerPanel } from './mpui';
import { RemoteCars } from './remote';
import { DRIFT_TRACK, Track } from './track';
import { UI } from './ui';
import { World, WORLD } from './world';
import { signTexture, Zone } from './zones';

const STORAGE_KEY = 'cv-drive:discovered';
const $ = (id: string) => document.getElementById(id)!;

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

/** `/project/<slug>`, `/en/project/<slug>` or `?project=<slug>` from the old site. */
function deepLinkSlug(): string | undefined {
  const m = location.pathname.match(/\/project\/([^/]+)/);
  return m?.[1] ?? new URLSearchParams(location.search).get('project') ?? undefined;
}

async function main() {
  applyStatic();
  document.querySelectorAll<HTMLButtonElement>('[data-lang]').forEach((b) =>
    b.addEventListener('click', () => setLang(b.dataset.lang as Lang)),
  );

  const isTouch = matchMedia('(pointer: coarse)').matches;
  const canvas = $('scene') as HTMLCanvasElement;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !isTouch, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, isTouch ? 1.5 : 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const sky = new THREE.Color('#a7dcf5');
  scene.background = sky;
  scene.fog = new THREE.Fog(sky, 130, 280);

  const camera = new THREE.PerspectiveCamera(34, window.innerWidth / window.innerHeight, 0.5, 600);

  scene.add(new THREE.HemisphereLight('#dff3ff', '#6d8f4e', 1.25));
  const sun = new THREE.DirectionalLight('#fff3dc', 2.4);
  sun.castShadow = true;
  const shadowRes = isTouch ? 1024 : 2048;
  sun.shadow.mapSize.set(shadowRes, shadowRes);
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
  const achievements = new Achievements();

  const progressEl = $('loader-bar');
  await Promise.all([
    loadModels((p) => {
      progressEl.style.width = `${Math.round(p * 100)}%`;
    }),
    document.fonts?.ready,
  ]);

  let projects = getProjects(lang);
  const ui = new UI(projects);
  ui.setProgress(1);

  const track = new Track();
  const drift = new Track(DRIFT_TRACK);
  const world = new World(projects, track, drift);
  scene.add(world.group);

  const skids = new SkidMarks();
  scene.add(skids.mesh);
  const smoke = new Smoke();
  scene.add(smoke.group);

  let shake = 0;
  const sound = new Sound();
  const car = new Car(
    world,
    {
      landed: (impact) => {
        shake = Math.min(1, impact / 18);
        if (impact > 14) sound.crash(impact * 0.5);
        smoke.burst(new THREE.Vector3(car.x, car.y, car.z), 10);
      },
      hit: (impact, tag) => {
        shake = Math.max(shake, Math.min(0.6, impact / 30));
        if (impact > 5) sound.crash(impact);
        // A real crash (not a scrape) loses the combo in progress, and on a drift lap
        // the points that combo added plus a small dent in what was already banked.
        if (impact > 10 && (driftScore > 25 || lapDrift > 0)) {
          // One penalty per crash: grinding along a wall doesn't keep chipping away.
          if (drift.lapStart !== null && sim - lastCrash > 1.5) {
            lastCrash = sim;
            const lost = Math.round(comboLap + (lapDrift - comboLap) * 0.1);
            lapDrift = Math.max(0, lapDrift - lost);
            if (lost > 0) ui.toast(t('driftCrash', { n: lost }), 1600);
          }
          driftScore = 0;
          driftHold = 0;
          comboLap = 0;
        }
        if (tag === 'police' && impact > 12) achievements.unlock('police');
      },
      knock: () => achievements.knock(),
    },
    achievements.car,
  );
  scene.add(car.root);

  // --- multiplayer (serverless, WebRTC) ---
  const net = new Multiplayer();
  const others = new RemoteCars(scene, world);
  net.onState = (s) => others.state(s);
  net.onLeave = (id) => others.remove(id);
  let netSend = 0;

  // --- zones ---
  const discovered = readDiscovered();
  const zones = world.zones.map((spot) => {
    const z = Zone.forProject(spot);
    z.setDiscovered(discovered.has(spot.project.slug));
    scene.add(z.group);
    return z;
  });
  const garageZone = new Zone(null, WORLD.garage.x, WORLD.garage.z, '#ffd23f', t('garage'), '🔧', { radius: WORLD.garage.r, coin: false });
  scene.add(garageZone.group);

  // Signposts: nudges north and west from the start, and arrows at the crossroads.
  const signs: { sprite: THREE.Sprite; key: Parameters<typeof t>[0]; badge: string; color: string }[] = [];
  const signpost = (key: Parameters<typeof t>[0], badge: string, color: string, x: number, y: number, z: number, k = 1, opacity = 1) => {
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: signTexture(t(key), badge, color), depthTest: false, transparent: true, opacity }));
    sprite.scale.set(10 * k, 3.125 * k, 1);
    sprite.position.set(x, y, z);
    sprite.renderOrder = 10;
    scene.add(sprite);
    signs.push({ sprite, key, badge, color });
    return sprite;
  };
  // These three wait around the car until it first moves, then glide out to their places.
  const guides = [
    { side: 1, sprite: signpost('trackSign', '🏁', '#ff5a5f', 72, 6, -8) },
    { side: 0, sprite: signpost('northSign', '🚗', '#ffd23f', 0, 7, -27) },
    { side: -1, sprite: signpost('hobbySign', '🛠️', '#9be15d', -29, 6, -9) },
  ].map((g) => ({ ...g, home: g.sprite.position.clone(), size: g.sprite.scale.clone() }));
  const GLIDE = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0.01 : 1.8; // seconds
  let glide = 0; // 0 = around the car, 1 = in place
  const updateGuides = (dt: number) => {
    if (glide >= 1) return;
    if (playing && !paused && (glide > 0 || car.speed > 0.5)) glide = Math.min(1, glide + dt / GLIDE);
    const k = glide * glide * (3 - 2 * glide);
    // Narrow screens get smaller signs, closer in and above the car, so all three fit.
    const half = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camOffset.length() * camera.aspect * (camera.aspect < 0.9 ? 1.25 : 1);
    const fit = Math.min(1, half / 12);
    const narrow = half < 16;
    const { x, z } = world.spawn;
    for (const g of guides) {
      const near = g.side ? new THREE.Vector3(x + g.side * Math.min(10, half * 0.5), 2, z - (narrow ? 4 : 0)) : new THREE.Vector3(x, 2, z - (narrow ? 8.5 : 7));
      g.sprite.position.lerpVectors(near, g.home, k);
      g.sprite.scale.copy(g.size).multiplyScalar(fit + (1 - fit) * k);
    }
  };
  signpost('hobbySign', '🛠️', '#9be15d', -74, 6, -9, 0.85);
  const { cross } = WORLD;
  signpost('startSign', '🏠', '#7bd389', cross.x - 15, 6, cross.z - 9, 0.85);
  signpost('trackSign', '🏁', '#ff5a5f', cross.x + 15, 6, cross.z - 9, 0.85);
  signpost('driftSign', '💨', '#2f7bf6', cross.x + 13, 6, cross.z + 14, 0.85);
  for (const p of world.pits) if (!p.project) signpost('emptySlot', '＋', '#8a8f9c', p.x, 4.5, p.z, 0.75, 0.75);

  const updateCounter = () => ui.setCounter(zones.filter((z) => discovered.has(z.spot!.project.slug)).length, zones.length);
  updateCounter();

  onLangChange(() => {
    projects = getProjects(lang);
    ui.setProjects(projects);
    zones.forEach((z) => {
      const p = projects.find((x) => x.slug === z.spot!.project.slug);
      if (p) z.setProject(p);
    });
    garageZone.setLabel(t('garage'), '🔧');
    for (const sg of signs) {
      const m = sg.sprite.material as THREE.SpriteMaterial;
      m.map?.dispose();
      m.map = signTexture(t(sg.key), sg.badge, sg.color);
      m.needsUpdate = true;
    }
    updateCounter();
    if (ui.listOpen && !ui.detailSlug) ui.openList(discovered);
  });

  // Camera: fixed angle, follows position only (never rotates with the car).
  const camOffset = new THREE.Vector3(0, 40, 30);
  const camTarget = new THREE.Vector3(car.x, 0, car.z);
  camera.position.copy(camTarget).add(camOffset);
  camera.lookAt(camTarget);

  // --- UI wiring ---
  let playing = false;
  let paused = false;
  let dismissedSlug: string | null = null;
  let inGarage = false;
  const garage = new Garage(achievements);
  garage.onPick = (key) => car.setModel(key);
  garage.onClose = () => {
    paused = false;
    clock.getDelta();
    canvas.focus();
  };
  achievements.onUnlock = () => {
    ui.toast(t('newCar'), 3200);
    sound.unlock();
  };

  ui.onListOpen = () => (paused = true);
  ui.onListClose = () => {
    paused = garage.isOpen;
    clock.getDelta();
    canvas.focus();
  };
  ui.onPanelClose = (slug) => (dismissedSlug = slug ?? dismissedSlug);

  const touch = $('touch');

  // Fullscreen: a button (HUD, or above the steering pad on phones) and the F key.
  const fsButtons = [$('fs'), $('fs-touch')];
  const showFs = () => {
    const on = isFullscreen();
    for (const b of fsButtons) {
      b.textContent = on ? '✕' : '⛶';
      b.setAttribute('aria-label', t(on ? 'exitFullscreen' : 'fullscreen'));
    }
  };
  if (canFullscreen) {
    fsButtons.forEach((b) => {
      b.hidden = false;
      b.addEventListener('click', () => void setFullscreen(!isFullscreen()));
    });
    onFullscreenChange(showFs);
    onLangChange(showFs);
    showFs();
    window.addEventListener('keydown', (e) => {
      if (e.code !== 'KeyF' || e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      void setFullscreen(!isFullscreen());
    });
  }
  $('ios-tip').hidden = !(iosBrowser && isTouch);

  // The name box in the HUD reopens the intro card as a pause menu; the car,
  // the found projects and any multiplayer session are left as they are.
  const openMenu = () => {
    if (!playing || ui.menuOpen) return;
    paused = true;
    input.enabled = false;
    ui.openMenu();
  };
  const closeMenu = () => {
    if (!ui.menuOpen) return;
    ui.closeMenu();
    input.enabled = true;
    paused = ui.listOpen || garage.isOpen;
    clock.getDelta();
    canvas.focus();
  };
  $('brand-btn').addEventListener('click', openMenu);
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && ui.menuOpen) closeMenu();
  });

  const start = () => {
    sound.start();
    if (playing) return closeMenu();
    // On phones, hide the browser bars when the game starts (the tap counts as a user gesture).
    if (isTouch) void setFullscreen(true);
    playing = true;
    input.enabled = true;
    ui.startGame();
    ui.toast(t('findAll'));
    // Point out fullscreen, sound and multiplayer once the HUD appears.
    [isTouch ? 'fs-touch' : 'fs', 'sound', 'mp'].forEach((id, i) => {
      const b = $(id);
      b.style.setProperty('--nudge-delay', `${0.8 + i * 0.25}s`);
      b.classList.add('nudge');
      b.addEventListener('animationend', () => b.classList.remove('nudge'), { once: true });
    });
    if (isTouch) {
      touch.hidden = false;
      if (matchMedia('(orientation: portrait)').matches) {
        const r = $('rotate');
        r.hidden = false;
        window.setTimeout(() => (r.hidden = true), 4000);
      }
    }
  };
  ui.ready(start, () => {
    // From the pause menu, the list replaces the menu and closing it resumes driving.
    if (ui.menuOpen) {
      ui.closeMenu();
      input.enabled = true;
    }
    ui.openList(discovered);
  });
  $('extra-fs').hidden = !canFullscreen;
  $('reset').addEventListener('click', () => resetCar());

  // Sound panel (HUD button). Shortcuts: M = music on/off, N = next song.
  const soundBtn = $('sound');
  const soundPanel = $('sound-panel');
  const sfxToggle = $('sfx-toggle') as HTMLInputElement;
  const musicToggle = $('music-toggle') as HTMLInputElement;
  const volume = $('volume') as HTMLInputElement;
  const showSound = () => {
    volume.value = String(Math.round(sound.volume * 100));
    $('volume-n').textContent = `${volume.value}%`;
    soundBtn.textContent = sound.enabled ? (sound.musicOn ? '🎵' : '🔊') : '🔇';
    sfxToggle.checked = sound.sfxOn;
    musicToggle.checked = sound.musicOn;
    $('track-title').textContent = sound.trackTitle;
    $('track-n').textContent = `${sound.track + 1} / ${TRACKS.length}`;
  };
  sound.onChange = showSound;
  showSound();
  const setPanel = (open: boolean) => {
    soundPanel.hidden = !open;
    soundBtn.setAttribute('aria-expanded', String(open));
  };
  soundBtn.addEventListener('click', () => {
    sound.start();
    setPanel(soundPanel.hidden);
  });
  // Give the keys back to the game after dragging (arrow keys would otherwise move the slider).
  volume.addEventListener('pointerup', () => volume.blur());
  volume.addEventListener('input', () => sound.setVolume(Number(volume.value) / 100));
  sfxToggle.addEventListener('change', () => sound.setSfx(sfxToggle.checked));
  musicToggle.addEventListener('change', () => sound.setMusic(musicToggle.checked));
  $('track-prev').addEventListener('click', () => sound.next(-1));
  $('track-next').addEventListener('click', () => sound.next(1));
  document.addEventListener('pointerdown', (e) => {
    if (!soundPanel.hidden && !(e.target as Element).closest('.sound-wrap:not(.mp-wrap)')) setPanel(false);
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !soundPanel.hidden) {
      setPanel(false);
      canvas.focus();
      return;
    }
    if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.target instanceof HTMLInputElement && e.target.type !== 'checkbox') return;
    if (e.target instanceof HTMLTextAreaElement) return;
    if (e.code === 'KeyM') {
      sound.setMusic(!sound.musicOn);
      ui.toast(t(sound.musicOn ? 'musicOn' : 'musicOff'), 1400);
    } else if (e.code === 'KeyN') {
      sound.next(1);
      ui.toast(`🎵 ${sound.trackTitle}`, 2000);
    }
  });
  $('open-list').addEventListener('click', () => ui.openList(discovered));
  setupMultiplayerPanel(net, (m) => ui.toast(m, 2000));

  // Ten taps on the name on the intro card = the Konami code for phones.
  // (The HUD name box opens the menu, which shows this name.)
  let brandTaps = 0;
  let brandTimer = 0;
  $('intro-title').addEventListener('click', () => {
    brandTaps++;
    window.clearTimeout(brandTimer);
    brandTimer = window.setTimeout(() => (brandTaps = 0), 1500);
    if (brandTaps >= 10) achievements.unlock('konami');
  });
  konami(() => playing && achievements.unlock('konami'));
  // For the curious who open DevTools: a nudge towards the hacker car.
  console.log(
    "%c🕵️ Psst. The garage remembers your unlocks in localStorage['cv-drive:unlocks']. Wonder what a hacker would add?",
    'color:#ff6b35;font-weight:bold',
  );
  window.setInterval(() => achievements.refresh(), 2000);

  if (isTouch) {
    document.body.classList.add('touch');
    touch.querySelectorAll<HTMLElement>('[data-touch]').forEach((b) => input.bindTouch(b, b.dataset.touch as 'gas'));
    input.bindSteerPad($('steer'), $('steer-knob'));
  }

  const slug = deepLinkSlug();
  const linked = slug ? projects.find((p) => p.slug === slug) : undefined;
  if (linked) {
    ui.openList(discovered);
    ui.openDetail(linked);
  }

  const resize = () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  };
  window.addEventListener('resize', resize);

  const clock = new THREE.Clock();
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) clock.getDelta();
    sound.suspend(document.hidden);
  });

  function resetCar() {
    if (drift.distance(car.x, car.z) < 30 || drift.lapStart !== null) car.reset(drift.resetPose());
    else car.reset(track.distance(car.x, car.z) < 30 || track.lapStart !== null ? track.resetPose() : undefined);
  }

  // --- loop ---
  const STEP = 1 / 120;
  const LAP_LIMIT = 120; // seconds
  let acc = 0;
  let t0 = 0; // render time
  let sim = 0; // physics time, used for lap timing
  let driftScore = 0;
  let driftHold = 0;
  /** Drift points gathered on the current drift track lap. */
  let lapDrift = 0;
  /** The part of lapDrift that the combo in progress has added (not yet banked). */
  let comboLap = 0;
  let lastCrash = -99;
  const DRIFT_BEST_KEY = 'cv-drive:best-drift-score-v2';
  const driftLaps = { last: null as number | null, best: Number(localStorage.getItem(DRIFT_BEST_KEY)) || null };
  let bestDrift = 0;
  let wasAir = false;
  let donutYaw = 0;
  let dwellSlug: string | null = null;
  let dwell = 0;

  const onLap = (e: ReturnType<Track['update']>[number]) => {
    switch (e.type) {
      case 'lap':
        ui.toast(e.record ? t('newBest', { t: formatTime(e.time) }) : t('lapTime', { t: formatTime(e.time) }), 3000);
        achievements.unlock('first-lap');
        if (e.time < 39) achievements.unlock('fast-lap');
        break;
      case 'invalid':
        ui.toast(t('missedCheckpoint'), 2600);
        break;
      case 'reverse-lap':
        achievements.unlock('reverse-lap');
        break;
    }
  };

  /**
   * Drift track laps: the drift points times a pace factor, (par / time)², capped at 2.
   * Par is the lap at ~15 m/s, so a slow, spinning lap scores little however much it slides.
   */
  const DRIFT_PAR = drift.length / 15;
  const driftPace = (time: number) => Math.min(2, (DRIFT_PAR / time) ** 2);
  const onDriftLap = (e: ReturnType<Track['update']>[number]) => {
    switch (e.type) {
      case 'lap': {
        const pace = driftPace(e.time);
        const m = pace.toFixed(2);
        const score = Math.round(lapDrift * pace);
        driftLaps.last = score;
        if (driftLaps.best === null || score > driftLaps.best) {
          driftLaps.best = score;
          try {
            localStorage.setItem(DRIFT_BEST_KEY, String(score));
          } catch {
            /* ignore */
          }
          ui.toast(t('newBestDriftScore', { n: score, m }), 3200);
        } else ui.toast(t('driftLapScore', { n: score, t: formatTime(e.time), m }), 3000);
        achievements.unlock('first-lap');
        if (score > 6000) achievements.unlock('drift-score');
        lapDrift = 0;
        comboLap = 0;
        break;
      }
      case 'start':
        lapDrift = 0;
        comboLap = 0;
        break;
      case 'invalid':
        lapDrift = 0;
        comboLap = 0;
        ui.toast(t('missedCheckpoint'), 2600);
        break;
    }
  };

  const tick = () => {
    requestAnimationFrame(tick);
    const dt = Math.min(clock.getDelta(), 0.1);
    t0 += dt;
    if (!paused) {
      input.update(dt);
      if (input.consume('KeyR')) resetCar();
      if (input.consume('Escape')) {
        dismissedSlug = ui.currentSlug;
        ui.hideProject();
      }

      acc += dt;
      while (acc >= STEP) {
        car.update(STEP, input);
        world.updateProps(STEP);
        sim += STEP;
        if (playing) {
          track.update(car.x, car.z, car.vx, car.vz, sim, STEP).forEach(onLap);
          drift.update(car.x, car.z, car.vx, car.vz, sim, STEP).forEach(onDriftLap);
        }
        // Back at the start plaza, or a lap past two minutes: drop the clock.
        const home = Math.hypot(car.x, car.z) < WORLD.plazaR;
        if (track.lapStart !== null && (sim - track.lapStart > LAP_LIMIT || home)) track.abortLap();
        if (drift.lapStart !== null && (sim - drift.lapStart > LAP_LIMIT || home)) {
          drift.abortLap();
          lapDrift = 0;
        comboLap = 0;
        }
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

      if (playing) {
        // Drift score
        if (drifting) {
          const pts = Math.abs(car.slip) * car.speed * dt * 0.6;
          driftScore += pts;
          if (drift.lapStart !== null) {
            // Only sliding that makes headway along the track counts for the lap: no doughnuts.
            const { i, d } = drift.nearest(car.x, car.z);
            const tg = drift.tangents[i];
            const ahead = (car.vx * tg.x + car.vz * tg.y) / Math.max(car.speed, 0.1);
            if (d < drift.width / 2 + 3 && ahead > 0.35) {
              lapDrift += pts;
              comboLap += pts;
            }
          }
          driftHold = 0.6;
          if (driftScore > 2500) achievements.unlock('drift');
        } else if (driftHold > 0) {
          driftHold -= dt;
          if (driftHold <= 0) {
            if (driftScore > 150 && driftScore > bestDrift) {
              bestDrift = driftScore;
              ui.toast(t('bestDrift', { n: Math.floor(bestDrift) }));
            }
            driftScore = 0;
            comboLap = 0;
          }
        }
        ui.drift(driftScore > 25 ? driftScore : null);

        // Air
        if (!car.grounded && car.airTime > 0.6 && !wasAir) {
          wasAir = true;
          ui.toast(t('bigAir'), 1200);
        }
        if (!car.grounded && car.airTime > 1.1) achievements.unlock('air');
        if (car.grounded) wasAir = false;

        // Donuts in the plaza: keep spinning the same way.
        const inPlaza = Math.hypot(car.x, car.z) < WORLD.plazaR && car.speed > 3;
        const yaw = car.yawRate * dt;
        if (!inPlaza || (donutYaw !== 0 && Math.sign(yaw) !== Math.sign(donutYaw) && Math.abs(car.yawRate) > 0.3)) donutYaw = 0;
        else donutYaw += yaw;
        if (Math.abs(donutYaw) >= 20 * Math.PI) achievements.unlock('donuts');

        // Hidden clearing
        if (Math.hypot(car.x - WORLD.secret.x, car.z - WORLD.secret.z) < 7) achievements.unlock('secret');

        // Lap HUD
        const onDrift = drift.lapStart !== null || drift.distance(car.x, car.z) < 40;
        if (onDrift) ui.lap(drift, sim, true, { cur: lapDrift, ...driftLaps });
        else ui.lap(track, sim, track.distance(car.x, car.z) < 40 || track.lapStart !== null);
        ui.wrongWay(track.wrongWay || drift.wrongWay);
      }

      // --- zones ---
      let inside: Zone | null = null;
      for (const z of zones) {
        z.active = Math.hypot(car.x - z.spot!.x, car.z - z.spot!.z) < WORLD.zoneR;
        if (z.active) inside = z;
        z.update(dt);
      }
      if (inside && playing) {
        const p = inside.spot!.project;
        if (!discovered.has(p.slug)) {
          discovered.add(p.slug);
          saveDiscovered(discovered);
          inside.setDiscovered(true);
          updateCounter();
          const n = zones.filter((z) => discovered.has(z.spot!.project.slug)).length;
          ui.toast(n >= zones.length ? t('allFound') : t('projectFound', { n, total: zones.length }));
          if (n >= zones.length) achievements.unlock('all-projects');
        }
        if (dismissedSlug !== p.slug) ui.showProject(p);
        if (dwellSlug === p.slug) {
          dwell += dt;
          if (dwell > 45) achievements.unlock('reader');
        } else {
          dwellSlug = p.slug;
          dwell = 0;
        }
      } else {
        dwellSlug = null;
        dismissedSlug = inside ? dismissedSlug : null;
        if (ui.currentSlug) ui.hideProject();
      }

      // --- garage ---
      garageZone.active = Math.hypot(car.x - WORLD.garage.x, car.z - WORLD.garage.z) < WORLD.garage.r;
      garageZone.update(dt);
      if (garageZone.active && !inGarage && playing) {
        inGarage = true;
        paused = true;
        car.vx = car.vz = 0;
        garage.open();
      } else if (!garageZone.active) inGarage = false;
    }

    // Other players: broadcast ~15 times a second, draw the rest.
    netSend += dt;
    if (netSend >= 1 / 15) {
      netSend = 0;
      net.send({ x: car.x, z: car.z, r: car.heading, w: car.steerAngle, d: car.grounded && car.drift > 0.35 && Math.abs(car.slip) > 2.2 && car.speed > 6, c: car.key });
    }
    others.update(dt, (p) => {
      if (Math.random() < 0.5) smoke.emit(p.clone().setY(p.y + 0.3), { size: 0.7 + Math.random() * 0.4 });
    });

    sound.update({
      speed: car.speed,
      maxSpeed: car.maxSpeed,
      throttle: input.throttle,
      drift: playing && !paused && car.speed > 6 && car.drift > 0.25 ? Math.min(1, Math.abs(car.slip) / 6) : 0,
      grounded: car.grounded,
      active: playing && !paused,
    });

    // --- camera ---
    const speedK = Math.min(1, car.speed / car.maxSpeed);
    const look = new THREE.Vector3(car.x + car.vx * 0.32, car.y * 0.5, car.z + car.vz * 0.32);
    camTarget.lerp(look, 1 - Math.exp(-4 * dt));
    const portrait = camera.aspect < 0.9 ? 1.25 : 1;
    const zoom = (1 + speedK * 0.22 + (car.grounded ? 0 : 0.08)) * portrait;
    const desired = camTarget.clone().addScaledVector(camOffset, zoom);
    camera.position.lerp(desired, 1 - Math.exp(-6 * dt));
    if (shake > 0) {
      camera.position.x += (Math.random() - 0.5) * shake * 0.8;
      camera.position.y += (Math.random() - 0.5) * shake * 0.8;
      shake = Math.max(0, shake - dt * 2.5);
    }
    camera.lookAt(camTarget);
    updateGuides(dt);

    sun.position.copy(camTarget).add(sunOffset);
    sun.target.position.copy(camTarget);

    if (playing) ui.drawMinimap(world, car, discovered, t0);
    renderer.render(scene, camera);
  };
  tick();

  if (import.meta.env.DEV) Object.assign(window, { __game: { net, others, camera, car, track, drift, world, achievements, garage, ui, tick, input, sound } });
}

main().catch((err) => {
  console.error(err);
  const start = document.getElementById('start');
  if (start) start.textContent = t('error');
});
