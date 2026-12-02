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
  /** Analog steering from the touch pad, -1..1, or null when not touched. */
  private pad: number | null = null;

  constructor() {
    window.addEventListener('keydown', (e) => {
      // Inside a text box (panel, list, project page) the keys scroll it instead of driving.
      const inBox = e.target instanceof Element && e.target.closest('.overlay:not([hidden]), #panel');
      if (inBox) return;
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

  /** Horizontal drag pad: thumb offset from where it landed = steering amount. */
  bindSteerPad(el: HTMLElement, knob: HTMLElement) {
    let id: number | null = null;
    let x0 = 0;
    const move = (e: PointerEvent) => {
      if (e.pointerId !== id) return;
      e.preventDefault();
      const dx = Math.max(-60, Math.min(60, e.clientX - x0));
      this.pad = -dx / 60;
      knob.style.transform = `translateX(${dx}px)`;
    };
    const end = (e: PointerEvent) => {
      if (e.pointerId !== id) return;
      id = null;
      this.pad = null;
      knob.style.transform = '';
      el.classList.remove('active');
    };
    el.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      id = e.pointerId;
      x0 = e.clientX;
      this.pad = 0;
      el.setPointerCapture(e.pointerId);
      el.classList.add('active');
    });
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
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
    if (on && this.pad !== null) {
      // Analog: follow the thumb directly, lightly smoothed.
      this.steer += (this.pad - this.steer) * Math.min(1, dt * 18);
      return;
    }
    // Fast to turn in, faster to centre: feels responsive but not twitchy.
    const rate = target === 0 ? 9 : Math.sign(target) !== Math.sign(this.steer) ? 12 : 6;
    const d = target - this.steer;
    this.steer += Math.sign(d) * Math.min(Math.abs(d), rate * dt);
    if (!on) this.pressed.clear();
  }
}
