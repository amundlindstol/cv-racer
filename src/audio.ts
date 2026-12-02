/**
 * Game sound: engine and tyre loops driven by the car, background music,
 * and one-shots for crashes and unlocks. Web Audio, started on the first
 * user gesture. The on/off choice is saved in localStorage.
 */

const KEY = "cv-drive:sound";
const url = (f: string) => `${import.meta.env.BASE_URL}audio/${f}`;

type Loop = { src: AudioBufferSourceNode; gain: GainNode };

export class Sound {
  enabled: boolean;
  private ctx?: AudioContext;
  private master?: GainNode;
  private buffers = new Map<string, AudioBuffer>();
  private engine?: Loop;
  private squeal?: Loop;
  private music?: Loop;
  private lastCrash = 0;

  constructor() {
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(KEY);
    } catch {
      /* storage blocked */
    }
    this.enabled = saved !== "off";
  }

  /** Call from a click/tap handler: browsers only allow audio after a gesture. */
  start() {
    if (this.ctx) {
      void this.ctx.resume();
      return;
    }
    const Ctx =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!Ctx) return;
    this.ctx = new Ctx();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.enabled ? 1 : 0;
    this.master.connect(this.ctx.destination);
    void this.load();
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
    gain.connect(this.master!);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    src.connect(gain);
    src.start();
    return { src, gain };
  }

  private async load() {
    try {
      // Small effects first so the car sounds right away; music streams in after.
      const [engine, squeal] = await Promise.all([
        this.buffer("engine.wav"),
        this.buffer("squeal.wav"),
      ]);
      this.engine = this.loop(engine, 0);
      this.squeal = this.loop(squeal, 0);
      await Promise.all([this.buffer("crash.wav"), this.buffer("unlock.mp3")]);
      this.music = this.loop(await this.buffer("music.mp3"), 0);
      this.music.gain.gain.setTargetAtTime(0.28, this.ctx!.currentTime, 1.5);
    } catch (e) {
      console.warn("Sound failed to load", e);
    }
  }

  setEnabled(on: boolean) {
    this.enabled = on;
    try {
      localStorage.setItem(KEY, on ? "on" : "off");
    } catch {
      /* ignore */
    }
    if (on) this.start();
    if (this.master && this.ctx)
      this.master.gain.setTargetAtTime(on ? 1 : 0, this.ctx.currentTime, 0.05);
  }

  toggle() {
    this.setEnabled(!this.enabled);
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
    if (!buf || !this.ctx || !this.enabled) return;
    const gain = this.ctx.createGain();
    gain.gain.value = volume;
    gain.connect(this.master!);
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
  }
}
