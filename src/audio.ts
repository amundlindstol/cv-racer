/**
 * Game sound: engine and tyre loops driven by the car, a background music
 * playlist, and one-shots for crashes and unlocks. Web Audio, started on the
 * first user gesture. Effects and music can be switched off separately; the
 * choice is saved in localStorage.
 */

const KEY = "cv-drive:sound";
const url = (f: string) => `${import.meta.env.BASE_URL}audio/${f}`;

/** Playlist in play order. The first song plays first on every visit. */
export const TRACKS = [
  { title: "Risør, fire-ni-fem-null", file: "music/risor-fire-ni-fem-null.mp3" },
  { title: "Amund ordner biffen", file: "music/amund-ordner-biffen.mp3" },
  { title: "Amund på Rattet", file: "music/amund-pa-rattet.mp3" },
  { title: "Low-Poly High Velocity", file: "music/low-poly-high-velocity.mp3" },
  {
    title: "Fredagsdeploy i solnedgang",
    file: "music/fredagsdeploy-i-solnedgang.mp3",
  },
] as const;

const MUSIC_VOLUME = 0.32;

/** Slider position to gain: squared, so the low end is finer (closer to how we hear). */
const gainFor = (v: number) => v * v;

type Loop = { src: AudioBufferSourceNode; gain: GainNode };
type Saved = { sfx: boolean; music: boolean; volume: number };

function loadSaved(): Saved {
  try {
    const raw = localStorage.getItem(KEY);
    // Older versions stored a single "on"/"off".
    if (raw === "off") return { sfx: false, music: false, volume: 1 };
    if (raw?.startsWith("{")) {
      const v = JSON.parse(raw) as Partial<Saved>;
      const vol = typeof v.volume === "number" && v.volume >= 0 && v.volume <= 1 ? v.volume : 1;
      return { sfx: v.sfx !== false, music: v.music !== false, volume: vol };
    }
  } catch {
    /* storage blocked or bad JSON */
  }
  return { sfx: true, music: true, volume: 1 };
}

export class Sound {
  sfxOn: boolean;
  musicOn: boolean;
  track = 0;
  /** Master volume 0..1 for music and effects. */
  volume: number;
  /** Called when on/off or the current song changes. */
  onChange?: () => void;

  private ctx?: AudioContext;
  private master?: GainNode;
  private sfxGain?: GainNode;
  private musicGain?: GainNode;
  private audio?: HTMLAudioElement;
  private buffers = new Map<string, AudioBuffer>();
  private engine?: Loop;
  private squeal?: Loop;
  private lastCrash = 0;

  constructor() {
    const s = loadSaved();
    this.sfxOn = s.sfx;
    this.musicOn = s.music;
    this.volume = s.volume;
  }

  /** True when anything is audible. */
  get enabled() {
    return this.sfxOn || this.musicOn;
  }

  get trackTitle() {
    return TRACKS[this.track].title;
  }

  /** Call from a click/tap handler: browsers only allow audio after a gesture. */
  start() {
    if (this.ctx) {
      void this.ctx.resume();
      if (this.musicOn) this.playMusic();
      return;
    }
    const Ctx =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!Ctx) return;
    this.ctx = new Ctx();
    this.master = this.ctx.createGain();
    this.master.gain.value = gainFor(this.volume);
    this.master.connect(this.ctx.destination);
    this.sfxGain = this.ctx.createGain();
    this.sfxGain.gain.value = this.sfxOn ? 1 : 0;
    this.sfxGain.connect(this.master);
    this.musicGain = this.ctx.createGain();
    this.musicGain.gain.value = 0;
    this.musicGain.connect(this.master);
    void this.loadEffects();
    if (this.musicOn) this.playMusic();
  }

  private async buffer(file: string) {
    const res = await fetch(url(file));
    const buf = await this.ctx!.decodeAudioData(await res.arrayBuffer());
    this.buffers.set(file, buf);
    return buf;
  }

  private loop(buf: AudioBuffer, volume: number): Loop {
    const ctx = this.ctx!;
    const gain = ctx.createGain();
    gain.gain.value = volume;
    gain.connect(this.sfxGain!);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    src.connect(gain);
    src.start();
    return { src, gain };
  }

  private async loadEffects() {
    try {
      // Car sounds first so they work right away.
      const [engine, squeal] = await Promise.all([
        this.buffer("engine.wav"),
        this.buffer("squeal.wav"),
      ]);
      this.engine = this.loop(engine, 0);
      this.squeal = this.loop(squeal, 0);
      await Promise.all([this.buffer("crash.wav"), this.buffer("unlock.mp3")]);
    } catch (e) {
      console.warn("Sound failed to load", e);
    }
  }

  /**
   * Music streams through an <audio> element (no need to decode whole
   * songs into memory), routed into Web Audio for the volume fade.
   */
  private musicElement() {
    if (this.audio || !this.ctx) return this.audio;
    const a = new Audio();
    a.preload = "auto";
    a.crossOrigin = "anonymous";
    a.addEventListener("ended", () => this.next());
    this.ctx.createMediaElementSource(a).connect(this.musicGain!);
    this.audio = a;
    return a;
  }

  private playMusic() {
    const a = this.musicElement();
    if (!a || !this.ctx) return;
    const src = url(TRACKS[this.track].file);
    if (!a.src.endsWith(src)) a.src = src;
    void a.play().catch(() => {
      /* blocked until the next gesture; start() retries */
    });
    this.musicGain!.gain.setTargetAtTime(
      MUSIC_VOLUME,
      this.ctx.currentTime,
      0.6,
    );
  }

  private stopMusic() {
    if (!this.ctx || !this.audio) return;
    this.musicGain!.gain.setTargetAtTime(0, this.ctx.currentTime, 0.08);
    const a = this.audio;
    window.setTimeout(() => {
      if (!this.musicOn) a.pause();
    }, 400);
  }

  private save() {
    try {
      localStorage.setItem(
        KEY,
        JSON.stringify({ sfx: this.sfxOn, music: this.musicOn, volume: this.volume }),
      );
    } catch {
      /* ignore */
    }
    this.onChange?.();
  }

  /** 0..1. Applies at once; saved. */
  setVolume(v: number) {
    this.volume = Math.min(1, Math.max(0, v));
    if (this.master && this.ctx) this.master.gain.setTargetAtTime(gainFor(this.volume), this.ctx.currentTime, 0.03);
    this.save();
  }

  setSfx(on: boolean) {
    this.sfxOn = on;
    this.start();
    if (this.sfxGain && this.ctx)
      this.sfxGain.gain.setTargetAtTime(on ? 1 : 0, this.ctx.currentTime, 0.05);
    this.save();
  }

  setMusic(on: boolean) {
    this.musicOn = on;
    this.start();
    if (!on) this.stopMusic();
    this.save();
  }

  /** Change song; turns music on if it was off. */
  next(step = 1) {
    this.track = (this.track + step + TRACKS.length) % TRACKS.length;
    if (this.audio) this.audio.currentTime = 0;
    if (!this.musicOn) {
      this.musicOn = true;
      this.start();
    } else if (this.ctx) {
      this.playMusic();
    }
    this.save();
  }

  /** Per frame. `active` is false while paused or before the game starts. */
  update(s: {
    speed: number;
    maxSpeed: number;
    throttle: number;
    drift: number;
    grounded: boolean;
    active: boolean;
  }) {
    const ctx = this.ctx;
    if (!ctx) return;
    const now = ctx.currentTime;
    const k = Math.min(1, s.speed / s.maxSpeed);
    if (this.engine) {
      const vol = s.active ? k * 0.01 + s.throttle * 0.08 : 0;
      this.engine.gain.gain.setTargetAtTime(vol, now, 0.08);
      // Revs rise with speed and a little with throttle; free-revving in the air.
      const rate = 0.7 + k * 1.05 + s.throttle * 0.12 + (s.grounded ? 0 : 0.15);
      this.engine.src.playbackRate.setTargetAtTime(rate, now, 0.1);
    }
    if (this.squeal) {
      const vol = s.active && s.grounded ? Math.min(0.5, s.drift * 0.15) : 0;
      this.squeal.gain.gain.setTargetAtTime(vol, now, vol > 0 ? 0.05 : 0.12);
      this.squeal.src.playbackRate.setTargetAtTime(0.9 + k * 0.2, now, 0.2);
    }
  }

  private play(file: string, volume: number, rate = 1) {
    const buf = this.buffers.get(file);
    if (!buf || !this.ctx || !this.sfxOn) return;
    const gain = this.ctx.createGain();
    gain.gain.value = volume;
    gain.connect(this.sfxGain!);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.playbackRate.value = rate;
    src.connect(gain);
    src.start();
  }

  /** Impact is the speed into the obstacle (m/s). */
  crash(impact: number) {
    const now = performance.now();
    if (now - this.lastCrash < 120) return;
    this.lastCrash = now;
    this.play(
      "crash.wav",
      Math.min(1, 0.25 + impact / 25),
      0.9 + Math.random() * 0.2,
    );
  }

  unlock() {
    this.play("unlock.mp3", 0.8);
  }

  /** Quieten everything while the tab is hidden. */
  suspend(hidden: boolean) {
    if (!this.ctx) return;
    void (hidden ? this.ctx.suspend() : this.ctx.resume());
    if (this.audio && this.musicOn)
      void (hidden ? this.audio.pause() : this.audio.play().catch(() => {}));
  }
}
