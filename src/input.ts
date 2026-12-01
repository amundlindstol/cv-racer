/** Keyboard + touch input, smoothed so steering feels analog. */
export class Input {
  throttle = 0;
  brake = 0;
  /** -1 (right) .. 1 (left), smoothed. */
  steer = 0;
  drift = false;
  enabled = false;

  private keys = new Set<string>();
  private touch = { left: false, right: false, gas: false, brake: false, drift: false };
  private pressed = new Set<string>();

  constructor() {
    window.addEventListener('keydown', (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code) && this.enabled) e.preventDefault();
      if (!this.keys.has(e.code)) this.pressed.add(e.code);
      this.keys.add(e.code);
    });
    window.addEventListener('keyup', (e) => this.keys.delete(e.code));
    window.addEventListener('blur', () => this.keys.clear());
  }

  bindTouch(el: HTMLElement, key: keyof Input['touch']) {
    const on = (e: Event) => {
      e.preventDefault();
      this.touch[key] = true;
      el.classList.add('active');
    };
    const off = (e: Event) => {
      e.preventDefault();
      this.touch[key] = false;
      el.classList.remove('active');
    };
    el.addEventListener('pointerdown', on);
    el.addEventListener('pointerup', off);
    el.addEventListener('pointercancel', off);
    el.addEventListener('pointerleave', off);
  }

  /** True once per key press. */
  consume(code: string): boolean {
    const had = this.pressed.has(code);
    this.pressed.delete(code);
    return had;
  }

  update(dt: number) {
    const k = this.keys;
    const t = this.touch;
    const on = this.enabled;
    this.throttle = on && (k.has('KeyW') || k.has('ArrowUp') || t.gas) ? 1 : 0;
    this.brake = on && (k.has('KeyS') || k.has('ArrowDown') || t.brake) ? 1 : 0;
    this.drift = on && (k.has('Space') || k.has('ShiftLeft') || k.has('ShiftRight') || t.drift);
    let target = 0;
    if (on && (k.has('KeyA') || k.has('ArrowLeft') || t.left)) target += 1;
    if (on && (k.has('KeyD') || k.has('ArrowRight') || t.right)) target -= 1;
    // Fast to turn in, faster to centre: feels responsive but not twitchy.
    const rate = target === 0 ? 9 : Math.sign(target) !== Math.sign(this.steer) ? 12 : 6;
    const d = target - this.steer;
    this.steer += Math.sign(d) * Math.min(Math.abs(d), rate * dt);
    if (!on) this.pressed.clear();
  }
}
