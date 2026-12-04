import type { ModelKey } from './assets';
import type { Lang } from './content/types';

/**
 * Hidden achievements. Each one unlocks a car. Conditions are never shown in
 * the UI, only the name, which doubles as the hint for locked cars.
 */
export interface Achievement {
  id: string;
  car: ModelKey;
  name: Record<Lang, string>;
}

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'first-lap', car: 'car/sedan-sports', name: { no: 'Første runde', en: 'First lap' } },
  { id: 'fast-lap', car: 'car/race', name: { no: 'Under 39 sekunder', en: 'Sub-39 club' } },
  { id: 'all-projects', car: 'car/taxi', name: { no: 'Har sett alt', en: 'Seen it all' } },
  { id: 'police', car: 'car/police', name: { no: 'Arrestert', en: 'You are under arrest' } },
  { id: 'reverse-lap', car: 'car/tractor', name: { no: 'Feil vei, hele veien', en: 'Wrong way, all the way' } },
  { id: 'donuts', car: 'car/firetruck', name: { no: 'Smultringbaker', en: 'Donut baker' } },
  { id: 'props', car: 'car/garbage-truck', name: { no: 'Ryddesjau', en: 'Tidy up' } },
  { id: 'air', car: 'car/ambulance', name: { no: 'Flyvetid', en: 'Frequent flyer' } },
  { id: 'drift', car: 'car/van', name: { no: 'Sidelengs', en: 'Sideways' } },
  { id: 'reader', car: 'car/delivery', name: { no: 'Leste faktisk CV-en', en: 'Actually read the CV' } },
  { id: 'secret', car: 'car/suv', name: { no: 'Utforsker', en: 'Off the beaten path' } },
  { id: 'konami', car: 'car/truck', name: { no: '↑↑↓↓←→←→BA', en: '↑↑↓↓←→←→BA' } },
  { id: 'drift-score', car: 'car/truck-flat', name: { no: 'Såpeglatt', en: 'Slippery when wet' } },
  // Never unlocked by the game: add "hacker" to localStorage['cv-drive:unlocks'] yourself.
  { id: 'hacker', car: 'train/train-electric-bullet-a', name: { no: 'Hacker', en: 'Hacker' } },
];

/** Every car in the garage, in display order. The sedan is free. */
export const CARS: ModelKey[] = ['car/sedan', ...ACHIEVEMENTS.map((a) => a.car)];

const UNLOCK_KEY = 'cv-drive:unlocks';
const CAR_KEY = 'cv-drive:car';
const PROPS_KEY = 'cv-drive:props';

function read<T>(key: string, fallback: T): T {
  try {
    const v = localStorage.getItem(key);
    return v === null ? fallback : (JSON.parse(v) as T);
  } catch {
    return fallback;
  }
}
function write(key: string, v: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(v));
  } catch {
    /* private mode */
  }
}

/** A hand-edited value may be anything; keep only a list. */
function toList(v: unknown): unknown[] {
  return Array.isArray(v) ? v : [];
}

export class Achievements {
  unlocked = new Set<string>(toList(read<unknown>(UNLOCK_KEY, [])).filter((x): x is string => typeof x === 'string'));
  propsKnocked = read<number>(PROPS_KEY, 0);
  onUnlock?: (a: Achievement) => void;

  get car(): ModelKey {
    const c = read<string>(CAR_KEY, 'car/sedan') as ModelKey;
    return this.has(c) ? c : 'car/sedan';
  }
  set car(k: ModelKey) {
    write(CAR_KEY, k);
  }

  /** Whether a car is available in the garage. */
  has(car: ModelKey) {
    if (car === 'car/sedan') return true;
    return ACHIEVEMENTS.some((a) => a.car === car && this.unlocked.has(a.id));
  }

  achievementFor(car: ModelKey) {
    return ACHIEVEMENTS.find((a) => a.car === car);
  }

  /**
   * Picks up unlocks written to localStorage by hand (DevTools), which is the only
   * way to get the hacker car. Reports each new one through onUnlock.
   */
  refresh() {
    for (const id of toList(read<unknown>(UNLOCK_KEY, []))) {
      if (typeof id !== 'string' || this.unlocked.has(id)) continue;
      const a = ACHIEVEMENTS.find((x) => x.id === id);
      if (!a) continue;
      this.unlocked.add(id);
      this.onUnlock?.(a);
    }
  }

  unlock(id: string) {
    this.refresh(); // don't overwrite a hand edit with a stale list
    if (this.unlocked.has(id)) return;
    const a = ACHIEVEMENTS.find((x) => x.id === id);
    if (!a) return;
    this.unlocked.add(id);
    write(UNLOCK_KEY, [...this.unlocked]);
    this.onUnlock?.(a);
  }

  knock() {
    this.propsKnocked++;
    if (this.propsKnocked % 5 === 0) write(PROPS_KEY, this.propsKnocked);
    if (this.propsKnocked >= 60) this.unlock('props');
  }
}

/** Watches keydowns for ↑↑↓↓←→←→BA. */
export function konami(onDone: () => void) {
  const seq = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'KeyB', 'KeyA'];
  let i = 0;
  window.addEventListener('keydown', (e) => {
    i = e.code === seq[i] ? i + 1 : e.code === seq[0] ? 1 : 0;
    if (i === seq.length) {
      i = 0;
      onDone();
    }
  });
}
