import './cv.css';
import { CV } from '../content/cv';
import type { CvRow } from '../content/cv-parse';
import { getProjects, type Project } from '../data/projects';
import { lang, onLangChange, setLang, t } from '../i18n';
import { renderMarkdown } from '../markdown';

/**
 * The printable CV at /cv/. Texts come from src/content/cv/{no,en}.md and the
 * projects from src/content/projects, so the CV and the game never disagree.
 * `npm run cv:pdf` prints this page to public/cv/*.pdf.
 */

export const PDF = { no: 'Amund-Lindstol-CV.pdf', en: 'Amund-Lindstol-CV-en.pdf' } as const;

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string, ...kids: (Node | string)[]) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  e.append(...kids);
  return e;
}

/** One line of Markdown (for links like [lindstol.dev](https://…)) without the <p> around it. */
const inline = (src: string) => [...renderMarkdown(src).firstChild!.childNodes];

/** 'YYYY-MM' → 'MM.YYYY' */
const month = (ym?: string) => (ym ? `${ym.slice(5, 7)}.${ym.slice(0, 4)}` : t('cvPresent'));

function rows(list: CvRow[], cls: string) {
  const dl = el('dl', cls);
  for (const r of list) dl.append(el('dt', '', ...inline(r.label)), el('dd', '', ...inline(r.text)));
  return dl;
}

function project(p: Project, showCustomer: boolean) {
  const art = el('article', 'cv-project');
  art.id = p.slug; // the game's project pages link here
  art.append(
    el(
      'header',
      '',
      ...(p.from ? [el('p', 'cv-when', p.from === p.to ? month(p.from) : `${month(p.from)} – ${month(p.to)}`)] : []),
      el('h3', '', p.customer && p.customer !== p.title ? `${p.customer} · ${p.title}` : p.title),
      el('p', 'cv-roles', p.roles.map((r) => r.title).join(', ')),
    ),
  );
  if (showCustomer && p.customerText) art.append(el('div', 'cv-md cv-customer', renderMarkdown(p.customerText)));
  if (p.projectText) art.append(el('div', 'cv-md', renderMarkdown(p.projectText)));
  for (const r of p.roles) {
    if (!r.text) continue;
    art.append(el('section', 'cv-role', el('h4', '', r.title), el('div', 'cv-md', renderMarkdown(r.text))));
  }
  const tech = p.cvTech ?? p.tech;
  if (tech?.length) art.append(el('p', 'cv-tech', el('strong', '', `${t('cvTech')}: `), tech.join(', ')));
  return art;
}

function render() {
  const cv = CV[lang];
  document.documentElement.lang = lang === 'no' ? 'nb' : 'en';
  document.title = t('cvTitle');
  document.querySelectorAll<HTMLButtonElement>('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
  $('cv-back').textContent = t('cvBack');
  const pdf = $<HTMLAnchorElement>('cv-pdf');
  pdf.textContent = t('cvDownload');
  pdf.href = `${import.meta.env.BASE_URL}cv/${PDF[lang]}`;

  const photo = el('img', 'cv-photo');
  photo.src = `${import.meta.env.BASE_URL}cv/portrait.jpg`;
  photo.alt = cv.photoAlt;
  photo.width = 386;
  photo.height = 400;

  const top = el(
    'header',
    'cv-top',
    el('div', 'cv-intro', el('p', 'cv-eyebrow', cv.heading), el('h1', '', cv.name), el('div', 'cv-md', renderMarkdown(cv.intro))),
    el('aside', 'cv-side', photo, rows(cv.facts, 'cv-facts')),
  );

  const sections = cv.sections.map((s) =>
    el('section', 'cv-section', el('h2', '', s.title), s.rows ? rows(s.rows, 'cv-rows') : el('div', 'cv-md', renderMarkdown(s.text!))),
  );

  // Newest first. The customer text is shown once, on the customer's newest project.
  const seen = new Set<string>();
  const all = getProjects(lang);
  const projects = all.filter((p) => !p.hobby).map((p) => {
    const first = !seen.has(p.customer);
    seen.add(p.customer);
    return project(p, first);
  });

  const hobby = all.filter((p) => p.hobby).map((p) => project(p, false));

  $('cv').replaceChildren(top, ...sections, el('section', 'cv-section cv-projects', el('h2', '', cv.projectsTitle), ...projects));
  if (hobby.length) $('cv').append(el('section', 'cv-section cv-hobby', el('h2', '', t('hobbyProjects')), ...hobby));
}

document.querySelectorAll<HTMLButtonElement>('[data-lang]').forEach((b) =>
  b.addEventListener('click', () => {
    setLang(b.dataset.lang as 'no' | 'en');
    const url = new URL(location.href);
    url.searchParams.set('lang', lang);
    history.replaceState(null, '', url);
  }),
);
onLangChange(render);
render();
// The page is built by script, so jump to /cv/#<project> ourselves.
if (location.hash) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();
