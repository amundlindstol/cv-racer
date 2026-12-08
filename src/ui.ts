import type { Project } from './data/projects';
import { formatDuration, formatMonth, formatTime, lang, t } from './i18n';
import { renderMarkdown } from './markdown';
import { PROFILE } from './content/profile';
import { PUBLIC_LINKS, revealContact, type Contact } from './contact';
import type { Track } from './track';
import { WORLD, type World } from './world';

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;

function el<K extends keyof HTMLElementTagNameMap>(tag: K, text?: string, cls?: string) {
  const e = document.createElement(tag);
  if (text) e.textContent = text;
  if (cls) e.className = cls;
  return e;
}

function chips(items: readonly string[]) {
  const ul = el('ul', undefined, 'chips');
  for (const x of items) ul.append(el('li', x));
  return ul;
}

/** A small "full list in the CV" link under a short list of chips. */
function cvMore(text: string, hash = '') {
  const a = el('a', text, 'cv-more');
  a.href = `${import.meta.env.BASE_URL}cv/?lang=${lang}${hash ? `#${hash}` : ''}`;
  return a;
}

/** Set after a person clicks "show contact info"; kept for the rest of the visit. */
let contact: Contact | null = null;

/** LinkedIn / GitHub links, plus contact details that appear only on click. */
function contactRow(): HTMLElement {
  const row = el('div', undefined, 'contact-row');
  const cv = el('a', t('cv'), 'btn primary small');
  cv.href = `${import.meta.env.BASE_URL}cv/?lang=${lang}`;
  row.append(cv);
  for (const l of PUBLIC_LINKS) {
    const a = el('a', l.label, 'btn ghost small');
    a.href = l.href;
    a.target = '_blank';
    a.rel = 'me noopener';
    row.append(a);
  }
  if (contact) {
    const c = contact;
    const mail = el('a', c.email, 'btn ghost small');
    mail.href = `mailto:${c.email}`;
    const tel = el('a', c.phoneLabel, 'btn ghost small');
    tel.href = `tel:${c.phone}`;
    row.append(mail, tel);
  } else {
    const b = el('button', t('showContact'), 'btn ghost small');
    b.type = 'button';
    b.addEventListener('click', (e) => {
      const c = revealContact(e);
      if (!c) return;
      contact = c;
      document.querySelectorAll<HTMLElement>('.contact-row').forEach((r) => r.replaceWith(contactRow()));
    });
    row.append(b);
  }
  return row;
}

const pad2 = (n: number) => String(n).padStart(2, '0');
const period = (from: string, to?: string) => (from === to ? formatMonth(from) : `${formatMonth(from)} – ${formatMonth(to)}`);
const coverUrl = (c: string) => import.meta.env.BASE_URL + c.replace(/^\//, '');

/** Minimap scale. */
const MM = { px: 2, size: 320, radius: 110 };

export class UI {
  private panel = $('panel');
  private toastEl = $('toast');
  private toastTimer = 0;
  private driftEl = $('drift');
  private driftScore = $('drift-score');
  private mini = $<HTMLCanvasElement>('minimap');
  private miniBg?: HTMLCanvasElement;
  currentSlug: string | null = null;
  /** Slug shown on the full project page, if open. */
  detailSlug: string | null = null;
  private discovered = new Set<string>();
  onListOpen?: () => void;
  onListClose?: () => void;
  onPanelClose?: (slug: string | null) => void;

  constructor(private projects: Project[]) {
    this.renderProfile();
    $('panel-close').addEventListener('click', () => {
      const slug = this.currentSlug;
      this.hideProject();
      this.onPanelClose?.(slug);
    });
    $('list-close').addEventListener('click', () => this.closeList());
    $('detail-back').addEventListener('click', () => this.backToList());
    $('detail-close').addEventListener('click', () => this.closeDetail());
    $('detail').addEventListener('click', (e) => {
      if (e.target === $('detail')) this.closeDetail();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      if (this.detailSlug) this.backToList();
      else if (this.listOpen) this.closeList();
    });
    $('list').addEventListener('click', (e) => {
      if (e.target === $('list')) this.closeList();
    });
  }

  /** Core skills on the intro card and at the top of the project list. */
  renderProfile() {
    $('intro-skills').replaceChildren(...PROFILE.top.map((x) => el('li', x)));
    const L = lang;
    const root = $('profile');
    const h = el('h3', t('coreSkills'));
    h.id = 'profile-title';
    const groups = el('dl', undefined, 'skill-groups');
    for (const g of PROFILE.groups) {
      const dd = el('dd');
      dd.append(chips(g.items));
      groups.append(el('dt', g[L]), dd);
    }
    const facts = el('dl', undefined, 'facts');
    for (const [k, v] of PROFILE[L].facts) facts.append(el('dt', k), el('dd', v));
    root.replaceChildren(h, el('p', PROFILE[L].summary, 'summary'), groups, cvMore(t('allSkills')), facts, contactRow());
    $('intro-links').replaceChildren(contactRow());
  }

  setProjects(projects: Project[]) {
    this.projects = projects;
    this.renderProfile();
    const slug = this.currentSlug;
    if (slug) {
      this.currentSlug = null;
      const p = projects.find((x) => x.slug === slug);
      if (p) this.showProject(p);
    }
    const d = this.projects.find((x) => x.slug === this.detailSlug);
    if (d) this.openDetail(d);
  }

  setProgress(p: number) {
    $('loader-bar').style.width = `${Math.round(p * 100)}%`;
    $('loader').setAttribute('aria-valuenow', String(Math.round(p * 100)));
  }

  ready(onStart: () => void, onList: () => void) {
    const start = $<HTMLButtonElement>('start');
    start.disabled = false;
    start.dataset.i18n = 'start';
    start.textContent = t('start');
    $('loader').classList.add('done');
    start.focus();
    start.addEventListener('click', onStart);
    $('intro-list').addEventListener('click', onList);
  }

  /** The intro card, reopened mid-game from the name box as a pause menu. */
  get menuOpen() {
    return this.playingStarted && !$('intro').hidden;
  }

  openMenu() {
    const start = $<HTMLButtonElement>('start');
    start.dataset.i18n = 'resume';
    start.textContent = t('resume');
    $('intro').hidden = false;
    $('brand-btn').setAttribute('aria-expanded', 'true');
    start.focus();
  }

  closeMenu() {
    $('intro').hidden = true;
    $('brand-btn').setAttribute('aria-expanded', 'false');
  }

  private playingStarted = false;

  startGame() {
    this.playingStarted = true;
    $('intro').hidden = true;
    $('hud').hidden = false;
    $('minimap').hidden = false;
    $('hint').hidden = false;
    window.setTimeout(() => $('hint').classList.add('fade'), 9000);
  }

  setCounter(found: number, total: number) {
    $('counter').textContent = t('counter', { n: found, total });
  }

  /* ---------- project panel ---------- */

  private fill(root: HTMLElement, p: Project, headingTag: 'h2' | 'h3') {
    const group = this.projects.filter((x) => !x.hobby === !p.hobby);
    const i = group.findIndex((x) => x.slug === p.slug);
    root.style.setProperty('--accent', p.color);
    if (p.cover) {
      const img = el('img', undefined, 'cover');
      img.src = coverUrl(p.cover);
      img.alt = p.coverAlt ?? '';
      img.loading = 'lazy';
      img.decoding = 'async';
      root.append(img);
    }
    root.append(el('p', `${t(p.hobby ? 'hobbyProject' : 'project')} ${pad2(i + 1)} / ${pad2(group.length)}`, 'eyebrow'));
    root.append(el(headingTag, p.title, 'title'));
    if (p.tagline) root.append(el('p', p.tagline, 'tagline'));
    const meta = el('dl', undefined, 'meta');
    if (p.customer) meta.append(el('dt', t('customer')), el('dd', p.customer));
    if (p.from) meta.append(el('dt', t('period')), el('dd', period(p.from, p.to)));
    if (meta.childElementCount) root.append(meta);
    if (p.tech?.length) {
      const s = el('section', undefined, 'tech');
      s.append(el('h4', t('tech')), chips(p.tech), cvMore(t('allTech'), p.slug));
      root.append(s);
    }
    if (p.projectText) {
      const s = el('section', undefined, 'md');
      s.append(el('h4', t('aboutProject')), renderMarkdown(p.projectText));
      root.append(s);
    }
    if (p.roles.length) {
      const s = el('section', undefined, 'md roles');
      s.append(el('h4', t('roles')));
      for (const r of p.roles) {
        const d = el('details');
        d.open = p.roles.length === 1;
        d.append(el('summary', r.title));
        d.append(renderMarkdown(r.text));
        s.append(d);
      }
      root.append(s);
    }
    if (p.customerText) {
      const s = el('section', undefined, 'md');
      s.append(el('h4', t('aboutCustomer')), renderMarkdown(p.customerText));
      root.append(s);
    }
  }

  showProject(p: Project) {
    if (this.currentSlug === p.slug) return;
    this.currentSlug = p.slug;
    const body = $('panel-body');
    body.replaceChildren();
    body.scrollTop = 0;
    this.fill(body, p, 'h2');
    this.panel.style.setProperty('--accent', p.color);
    this.panel.classList.add('on');
    this.panel.setAttribute('aria-hidden', 'false');
  }

  hideProject() {
    this.currentSlug = null;
    this.panel.classList.remove('on');
    this.panel.setAttribute('aria-hidden', 'true');
  }

  /* ---------- list ---------- */

  openList(discovered: Set<string> = this.discovered, focusSlug?: string) {
    this.discovered = discovered;
    const wasOpen = this.listOpen;
    const cards = (list: Project[]) =>
      list.map((p) => {
        const li = el('li');
        li.id = `p-${p.slug}`;
        li.style.setProperty('--c', p.color);
        const btn = el('button', undefined, 'card');
        btn.type = 'button';
        const h = el('h3', p.title);
        if (p.featured) {
          const star = el('span', '★', 'star');
          star.title = t('featured');
          star.setAttribute('aria-label', t('featured'));
          star.setAttribute('role', 'img');
          h.prepend(star);
        }
        btn.append(h);
        const sub = p.customer || p.tagline;
        if (sub) btn.append(el('p', sub, 'customer'));
        if (p.from) {
          const per = el('p', period(p.from, p.to), 'period');
          per.append(el('span', ` · ${formatDuration(p.from, p.to)}`, 'duration'));
          btn.append(per);
        }
        if (p.roles.length) {
          const ul = el('ul', undefined, 'roles');
          for (const r of p.roles) ul.append(el('li', r.title));
          btn.append(ul);
        }
        if (discovered.has(p.slug)) btn.append(el('span', '✓', 'found'));
        btn.addEventListener('click', () => this.openDetail(p));
        li.append(btn);
        return li;
      });
    const hobby = this.projects.filter((p) => p.hobby);
    $('list-items').replaceChildren(...cards(this.projects.filter((p) => !p.hobby)));
    $('hobby-items').replaceChildren(...cards(hobby));
    $('hobby-title').hidden = !hobby.length;
    $('list').hidden = false;
    const target = focusSlug ? document.getElementById(`p-${focusSlug}`) : null;
    if (target) {
      target.scrollIntoView({ block: 'center' });
      target.classList.add('focus');
      target.querySelector('button')?.focus({ preventScroll: true });
    } else {
      $('list-items').parentElement!.scrollTop = 0;
      $('list-close').focus({ preventScroll: true });
    }
    if (!wasOpen) this.onListOpen?.();
  }

  /** Full project page, for reading without driving. */
  openDetail(p: Project) {
    const wasOpen = this.listOpen;
    this.detailSlug = p.slug;
    const body = $('detail-body');
    body.replaceChildren();
    this.fill(body, p, 'h2');
    body.querySelector('h2')!.id = 'detail-title';
    body.querySelectorAll('details').forEach((d) => (d.open = true));
    $('detail').style.setProperty('--accent', p.color);
    $('list').hidden = true;
    $('detail').hidden = false;
    $('detail').querySelector('.list-wrap')!.scrollTop = 0;
    $('detail-back').focus({ preventScroll: true });
    if (!wasOpen) this.onListOpen?.();
  }

  private backToList() {
    const slug = this.detailSlug;
    this.detailSlug = null;
    $('detail').hidden = true;
    this.openList(this.discovered, slug ?? undefined);
  }

  private closeDetail() {
    if (!this.detailSlug) return;
    this.detailSlug = null;
    $('detail').hidden = true;
    this.onListClose?.();
  }

  closeList() {
    if ($('list').hidden) return;
    $('list').hidden = true;
    this.onListClose?.();
  }

  /** List or project page is showing (the game is paused). */
  get listOpen() {
    return !$('list').hidden || !$('detail').hidden;
  }

  /* ---------- HUD bits ---------- */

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

  private lapShown = false;
  /** Lap box. On the drift track, `drift` swaps last/best lap times for scores and shows the lap's drift points. */
  lap(track: Track, time: number, show: boolean, drift?: { cur: number; last: number | null; best: number | null }) {
    const box = $('lap');
    if (show !== this.lapShown) {
      box.hidden = !show;
      this.lapShown = show;
    }
    if (!show) return;
    box.classList.toggle('drift-mode', !!drift);
    const cur = track.currentTime(time);
    $('lap-cur').textContent = cur === null ? '–:––.––' : formatTime(cur);
    const pts = (n: number | null) => (n === null ? '–' : String(Math.round(n)));
    $('lap-pts').textContent = drift ? pts(track.lapStart === null ? null : drift.cur) : '';
    $('lap-last').textContent = drift ? pts(drift.last) : track.lastLap === null ? '–' : formatTime(track.lastLap);
    $('lap-best').textContent = drift ? pts(drift.best) : track.best === null ? '–' : formatTime(track.best);
  }

  private wrong = false;
  wrongWay(on: boolean) {
    if (on === this.wrong) return;
    this.wrong = on;
    $('wrong-way').classList.toggle('on', on);
  }

  /* ---------- minimap ---------- */

  private buildMiniBg(world: World) {
    const { minX, maxX, minZ, maxZ } = WORLD;
    const k = MM.px;
    const c = document.createElement('canvas');
    c.width = (maxX - minX) * k;
    c.height = (maxZ - minZ) * k;
    const g = c.getContext('2d')!;
    const P = (x: number, z: number) => [(x - minX) * k, (z - minZ) * k] as const;
    g.fillStyle = '#86c45a';
    g.fillRect(0, 0, c.width, c.height);
    // Forest
    g.fillStyle = '#5f9e43';
    for (const [x, z] of world.trees) {
      const [px, pz] = P(x, z);
      g.beginPath();
      g.arc(px, pz, 4.5 * k, 0, Math.PI * 2);
      g.fill();
    }
    // Hub roads
    g.strokeStyle = '#4b505c';
    g.lineWidth = WORLD.roadW * k;
    g.lineCap = 'round';
    g.beginPath();
    const [ox, oz] = P(0, 0);
    g.arc(ox, oz, WORLD.ringR * k, 0, Math.PI * 2);
    for (const s of world.spokes) {
      g.moveTo(...P(s.ax, s.az));
      g.lineTo(...P(s.bx, s.bz));
    }
    g.stroke();
    g.fillStyle = '#545a66';
    g.beginPath();
    g.arc(ox, oz, WORLD.plazaR * k, 0, Math.PI * 2);
    g.fill();
    // The project and hobby roads with their pit stops, the drift track road and both tracks.
    g.lineJoin = 'round';
    const line = (pts: { x: number; y: number }[], w: number, closed: boolean) => {
      g.lineWidth = w * k;
      g.beginPath();
      pts.forEach((p, i) => (i ? g.lineTo(...P(p.x, p.y)) : g.moveTo(...P(p.x, p.y))));
      if (closed) g.closePath();
      g.stroke();
    };
    for (const r of world.roads) line(r.pts, WORLD.pathW, false);
    g.fillStyle = '#545a66';
    for (const p of world.pits) {
      g.beginPath();
      g.arc(...P(p.x, p.z), WORLD.pitR * k, 0, Math.PI * 2);
      g.fill();
    }
    g.strokeStyle = '#4b505c';
    for (const tr of [world.track, world.drift]) line(tr.pts, tr.width, true);
    // Start lines
    g.strokeStyle = '#ffffff';
    for (const tr of [world.track, world.drift]) {
      const s0 = tr.gate(0);
      const h = tr.width / 2;
      g.lineWidth = 2.5 * k;
      g.beginPath();
      g.moveTo(...P(s0.x - s0.nx * h, s0.z - s0.nz * h));
      g.lineTo(...P(s0.x + s0.nx * h, s0.z + s0.nz * h));
      g.stroke();
    }
    // Ramps
    g.fillStyle = '#f08a24';
    for (const r of world.ramps) {
      const len = r.profile[r.profile.length - 1][0];
      g.save();
      g.translate(...P(r.x + (Math.sin(r.angle) * len) / 2, r.z + (Math.cos(r.angle) * len) / 2));
      g.rotate(-r.angle);
      g.fillRect((-r.width / 2) * k, (-len / 2) * k, r.width * k, len * k);
      g.restore();
    }
    this.miniBg = c;
  }

  drawMinimap(world: World, car: { x: number; z: number; heading: number }, discovered: Set<string>, time: number) {
    if (!this.miniBg) this.buildMiniBg(world);
    const g = this.mini.getContext('2d')!;
    const S = MM.size;
    const k = (S / 2) / MM.radius; // canvas px per world unit
    const C = S / 2;
    const P = (x: number, z: number) => [C + (x - car.x) * k, C + (z - car.z) * k] as const;
    g.save();
    g.fillStyle = '#5f9e43';
    g.fillRect(0, 0, S, S);
    // Background: crop around the car.
    const bk = MM.px;
    const sx = (car.x - MM.radius - WORLD.minX) * bk;
    const sz = (car.z - MM.radius - WORLD.minZ) * bk;
    g.imageSmoothingEnabled = true;
    g.drawImage(this.miniBg!, sx, sz, MM.radius * 2 * bk, MM.radius * 2 * bk, 0, 0, S, S);

    // Garage
    const [gx, gz] = P(WORLD.garage.x, WORLD.garage.z);
    g.font = '18px system-ui, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('🔧', gx, gz);

    const inside = (x: number, z: number) => x > 14 && x < S - 14 && z > 14 && z < S - 14;
    // Only the nearest undiscovered project gets an arrow at the edge: the next stop, not a swarm.
    let next: (typeof world.zones)[number] | null = null;
    let nd = Infinity;
    for (const zn of world.zones) {
      const d = Math.hypot(zn.x - car.x, zn.z - car.z);
      if (!discovered.has(zn.project.slug) && d < nd) {
        nd = d;
        next = zn;
      }
    }
    for (const zn of world.zones) {
      const found = discovered.has(zn.project.slug);
      const [px, pz] = P(zn.x, zn.z);
      if (inside(px, pz)) {
        g.beginPath();
        g.arc(px, pz, found ? 9 : 11 + Math.sin(time * 4) * 2, 0, Math.PI * 2);
        g.fillStyle = found ? 'rgba(255,255,255,0.9)' : zn.project.color;
        g.fill();
        g.lineWidth = 3;
        g.strokeStyle = '#141620';
        g.stroke();
        g.fillStyle = '#141620';
        g.font = '700 12px "DM Sans", sans-serif';
        g.fillText(found ? '✓' : String(zn.index + 1), px, pz + 1);
      } else if (zn === next) {
        // Edge arrow pointing to an undiscovered major project.
        const a = Math.atan2(pz - C, px - C);
        const r = C - 14;
        const ex = C + Math.cos(a) * r;
        const ez = C + Math.sin(a) * r;
        g.save();
        g.translate(ex, ez);
        g.rotate(a);
        g.beginPath();
        g.moveTo(9, 0);
        g.lineTo(-6, -7);
        g.lineTo(-6, 7);
        g.closePath();
        g.fillStyle = zn.project.color;
        g.fill();
        g.lineWidth = 2;
        g.strokeStyle = '#141620';
        g.stroke();
        g.restore();
      }
    }
    // Car arrow, always in the centre.
    g.translate(C, C);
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
