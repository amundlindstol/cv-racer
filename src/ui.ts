import type { Project } from './data/projects';
import { WORLD, type World } from './world';

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;

function el<K extends keyof HTMLElementTagNameMap>(tag: K, text?: string, cls?: string) {
  const e = document.createElement(tag);
  if (text) e.textContent = text;
  if (cls) e.className = cls;
  return e;
}

export class UI {
  private panel = $('panel');
  private toastEl = $('toast');
  private toastTimer = 0;
  private driftEl = $('drift');
  private driftScore = $('drift-score');
  private mini = $<HTMLCanvasElement>('minimap');
  private miniBg?: HTMLCanvasElement;
  currentSlug: string | null = null;
  onListOpen?: () => void;
  onListClose?: () => void;
  onPanelClose?: () => void;

  constructor(private projects: Project[]) {
    $('panel-close').addEventListener('click', () => {
      this.hideProject();
      this.onPanelClose?.();
    });
    $('list-close').addEventListener('click', () => this.closeList());
    $('list').addEventListener('click', (e) => {
      if (e.target === $('list')) this.closeList();
    });
  }

  setProgress(p: number) {
    $('loader-bar').style.width = `${Math.round(p * 100)}%`;
    $('loader').setAttribute('aria-valuenow', String(Math.round(p * 100)));
  }

  ready(onStart: () => void, onList: () => void) {
    const start = $<HTMLButtonElement>('start');
    start.disabled = false;
    start.textContent = 'Start driving';
    $('loader').classList.add('done');
    start.focus();
    start.addEventListener('click', onStart, { once: true });
    $('intro-list').addEventListener('click', onList);
  }

  startGame() {
    $('intro').hidden = true;
    $('hud').hidden = false;
    $('minimap').hidden = false;
    $('hint').hidden = false;
  }

  setCounter(found: number, total: number) {
    $('counter').textContent = `${found} / ${total} projects found`;
  }

  showProject(p: Project, index: number) {
    if (this.currentSlug === p.slug) return;
    this.currentSlug = p.slug;
    this.panel.style.setProperty('--accent', p.color ?? '#ff6b35');
    $('p-index').textContent = `Project ${String(index + 1).padStart(2, '0')} / ${String(this.projects.length).padStart(2, '0')}`;
    $('p-title').textContent = p.title;
    $('p-tagline').textContent = p.tagline;
    const meta = $('p-meta');
    meta.replaceChildren();
    for (const [k, v] of [['Role', p.role], ['Period', p.period], ['Client', p.client]] as const) {
      if (!v) continue;
      meta.append(el('dt', k), el('dd', v));
    }
    meta.hidden = !meta.children.length;
    $('p-desc').textContent = p.description;
    const tags = $('p-tags');
    tags.replaceChildren(...p.tags.map((t) => el('li', t)));
    const link = $<HTMLAnchorElement>('p-link');
    link.hidden = !p.url;
    if (p.url) link.href = p.url;
    this.panel.classList.add('on');
    this.panel.setAttribute('aria-hidden', 'false');
  }

  hideProject() {
    this.currentSlug = null;
    this.panel.classList.remove('on');
    this.panel.setAttribute('aria-hidden', 'true');
  }

  openList(discovered: Set<string> = new Set()) {
    const ol = $('list-items');
    ol.replaceChildren(
      ...this.projects.map((p, i) => {
        const li = el('li');
        li.style.setProperty('--c', p.color ?? '#ff6b35');
        li.append(el('p', `${String(i + 1).padStart(2, '0')}${discovered.has(p.slug) ? ' · found ✓' : ''}`, 'found'));
        li.append(el('h3', p.title));
        if (p.tagline) li.append(el('p', p.tagline));
        const meta = [p.role, p.period].filter(Boolean).join(' · ');
        if (meta) li.append(el('p', meta));
        if (p.tags.length) {
          const ul = el('ul', undefined, 'tags');
          ul.append(...p.tags.map((t) => el('li', t)));
          li.append(ul);
        }
        if (p.url) {
          const a = el('a', 'Read the full case →');
          a.href = p.url;
          a.target = '_blank';
          a.rel = 'noopener';
          li.append(a);
        }
        return li;
      }),
    );
    $('list').hidden = false;
    $('list-close').focus();
    this.onListOpen?.();
  }

  closeList() {
    $('list').hidden = true;
    this.onListClose?.();
  }

  get listOpen() {
    return !$('list').hidden;
  }

  toast(msg: string, ms = 2200) {
    this.toastEl.textContent = msg;
    this.toastEl.classList.add('on');
    clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => this.toastEl.classList.remove('on'), ms);
  }

  drift(score: number | null) {
    if (score === null) {
      this.driftEl.classList.remove('on');
      return;
    }
    this.driftEl.classList.add('on');
    this.driftScore.textContent = String(Math.floor(score));
  }

  /* ---------- minimap ---------- */

  private buildMiniBg(world: World) {
    const c = document.createElement('canvas');
    c.width = c.height = 320;
    const g = c.getContext('2d')!;
    const R = WORLD.bound + 8;
    const k = 160 / R;
    const P = (v: number) => 160 + v * k;
    g.fillStyle = '#86c45a';
    g.fillRect(0, 0, 320, 320);
    g.strokeStyle = '#4b505c';
    g.lineWidth = WORLD.roadW * k;
    g.lineCap = 'round';
    g.beginPath();
    g.arc(160, 160, WORLD.ringR * k, 0, Math.PI * 2);
    for (const s of world.spokes) {
      g.moveTo(P(s.ax), P(s.az));
      g.lineTo(P(s.bx), P(s.bz));
    }
    g.stroke();
    g.fillStyle = '#545a66';
    g.beginPath();
    g.arc(160, 160, WORLD.plazaR * k, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#f08a24';
    for (const r of world.ramps) {
      const len = r.profile[r.profile.length - 1][0];
      g.save();
      g.translate(P(r.x + Math.sin(r.angle) * len / 2), P(r.z + Math.cos(r.angle) * len / 2));
      g.rotate(-r.angle);
      g.fillRect((-r.width / 2) * k, (-len / 2) * k, r.width * k, len * k);
      g.restore();
    }
    this.miniBg = c;
  }

  drawMinimap(world: World, car: { x: number; z: number; heading: number }, discovered: Set<string>, t: number) {
    if (!this.miniBg) this.buildMiniBg(world);
    const g = this.mini.getContext('2d')!;
    const R = WORLD.bound + 8;
    const k = 160 / R;
    const P = (v: number) => 160 + v * k;
    g.drawImage(this.miniBg!, 0, 0);
    for (const zn of world.zones) {
      const found = discovered.has(zn.project.slug);
      g.beginPath();
      g.arc(P(zn.x), P(zn.z), found ? 9 : 11 + Math.sin(t * 4) * 2, 0, Math.PI * 2);
      g.fillStyle = found ? 'rgba(255,255,255,0.9)' : zn.project.color ?? '#ff6b35';
      g.fill();
      g.lineWidth = 3;
      g.strokeStyle = '#141620';
      g.stroke();
      g.fillStyle = '#141620';
      g.font = '700 12px "DM Sans", sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(found ? '✓' : String(zn.index + 1), P(zn.x), P(zn.z) + 1);
    }
    // Car arrow
    g.save();
    g.translate(P(car.x), P(car.z));
    g.rotate(-car.heading + Math.PI);
    g.beginPath();
    g.moveTo(0, -12);
    g.lineTo(8, 9);
    g.lineTo(0, 4);
    g.lineTo(-8, 9);
    g.closePath();
    g.fillStyle = '#ff3b30';
    g.fill();
    g.lineWidth = 3;
    g.strokeStyle = '#fff';
    g.stroke();
    g.restore();
  }
}
