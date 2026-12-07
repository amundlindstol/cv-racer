import type { Lang } from "./content/types";

const STRINGS = {
  no: {
    title: "Amund Berger Lindstøl — Fullstack-utvikler og Tech Lead",
    eyebrow: "Portefølje · kjørbar utgave",
    lede: "Ta bilen en tur. Sjekk ut prosjektene mine. Drifting og musikk er anbefalt.",
    controls: "Kontroller",
    kDrive: "eller piler",
    kDriveVerb: "kjør",
    kDrift: "håndbrekk / drift",
    kReset: "tilbakestill bil",
    loading: "Laster…",
    start: "Start å kjøre",
    menu: "Meny – Amund Lindstøl",
    resume: "Fortsett å kjøre",
    extras: "Mer i spillet",
    xFsTitle: "Fullskjerm",
    xFs: "Bruk ⛶-knappen i spillet.",
    xMusicTitle: "Musikk",
    xMusic: "Egne låter på bilradioen – slå på under 🔊.",
    xMpTitle: "Flerspiller",
    xMp: "Kjør sammen med en venn under 👥. Ingen server, ingen konto.",
    skip: "Hopp til prosjektlisten",
    allProjects: "Alle prosjekter",
    hobbyProjects: "Hobbyprosjekter",
    hobbyProject: "Hobbyprosjekt",
    projectsShort: "Prosjekter",
    reset: "Tilbakestill",
    resetCar: "Tilbakestill bil",
    counter: "{n} / {total} prosjekter funnet",
    hint: "Kjør inn i en lysende ring for å åpne et prosjekt",
    hintDrift: "for å drifte",
    closeProject: "Lukk prosjekt",
    backToDriving: "Tilbake til kjøringen",
    backToList: "← Alle prosjekter",
    sound: "Lyd og musikk",
    soundTitle: "Lyd",
    sfx: "Lydeffekter",
    music: "Musikk",
    nowPlaying: "Spilles nå",
    prevSong: "Forrige sang",
    nextSong: "Neste sang (N)",
    kMusic: "musikk av/på",
    kNext: "neste sang",
    volume: "Volum",
    showContact: "Vis kontaktinfo",
    cv: "Kjedelig CV",
    cvTitle: "CV – Amund Lindstøl",
    cvDownload: "Last ned PDF",
    cvBack: "← Til lindstol.dev",
    cvTech: "Metode/teknologi",
    cvPresent: "d.d.",
    fullscreen: "Fullskjerm",
    exitFullscreen: "Avslutt fullskjerm",
    iosTip:
      "Tips: Trykk Del og «Legg til på Hjem-skjerm» for å spille i fullskjerm.",
    mp: "Flerspiller",
    mpAlone: "Ikke tilkoblet. Ingen server: dere utveksler to koder selv.",
    mpPlayers: "{n} tilkoblet",
    mpHost: "Vær vert (lag invitasjon)",
    mpJoin: "Bli med (har invitasjon)",
    mpMakeInvite: "Lag invitasjonskode",
    mpInvite: "Send denne koden til vennen din:",
    mpPasteAnswer: "Lim inn svarkoden de sender tilbake:",
    mpConnect: "Koble til",
    mpPasteInvite: "Lim inn invitasjonskoden:",
    mpMakeAnswer: "Lag svarkode",
    mpAnswer: "Send denne koden tilbake til verten:",
    mpCopy: "Kopier",
    mpCopied: "Kopiert!",
    mpLeave: "Koble fra",
    mpBadCode: "Ugyldig kode",
    mpFailed: "Kunne ikke koble til",
    mpUnsupported: "Nettleseren støtter ikke direkte tilkobling",
    mpJoined: "🏁 Spiller koblet til",
    project: "Prosjekt",
    customer: "Kunde",
    period: "Periode",
    now: "nå",
    years: "{n} år",
    month1: "1 mnd",
    months: "{n} mnd",
    featured: "Et av de største prosjektene",
    aboutCustomer: "Om kunden",
    aboutProject: "Om prosjektet",
    roles: "Roller",
    tech: "Nøkkelteknologi",
    allTech: "Alle teknologier i CV-en →",
    coreSkills: "Kjernekompetanse",
    allSkills: "Hele kompetanselista i CV-en →",
    role: "Fullstack-utvikler og Tech Lead · Lidenskap for komplekse problemer.",
    found: "funnet ✓",
    hidden: "gjemt i skogen",
    findAll: "Finn alle de lysende ringene!",
    projectFound: "Prosjekt funnet! {n} / {total}",
    allFound: "Alle prosjekter funnet – takk for besøket! 🏁",
    bestDrift: "Ny driftrekord: {n}",
    bigAir: "Høyt svev! 🚀",
    error: "Noe gikk galt – se prosjektlisten",
    drift: "Drift",
    lap: "Runde",
    best: "Beste",
    last: "Forrige",
    lapTime: "Rundetid {t}",
    newBest: "Ny rekord! {t}",
    missedCheckpoint: "Du kuttet banen – runden teller ikke",
    wrongWay: "Feil vei!",
    trackSign: "Racerbane →",
    northSign: "Prosjekter ↑",
    hobbySign: "← Hobbyprosjekter",
    startSign: "← Start",
    driftSign: "Driftbane ↓",
    emptySlot: "Ledig plass",
    driftLapScore: "Driftrunde: {n} poeng ({t}, tempo ×{m})",
    newBestDriftScore: "Ny rekord på driftbanen! {n} poeng (tempo ×{m})",
    driftCrash: "Krasj! −{n} poeng",
    driftPts: "Poeng",
    garage: "Garasje",
    garageTitle: "Garasjen",
    garageCount: "{n} / {total} biler",
    locked: "Låst",
    choose: "Velg",
    chosen: "Valgt",
    newCar: "🔓 Ny bil i garasjen",
    close: "Lukk",
    rotate: "Snu telefonen for best opplevelse",
    musicOn: "🎵 Musikk på",
    musicOff: "🔇 Musikk av",
  },
  en: {
    title: "Amund Berger Lindstøl — Full-stack developer and Tech Lead",
    eyebrow: "Portfolio · drivable edition",
    lede: "Take the car for a spin. Check out my projects. Drifting and music are recommended.",
    controls: "Controls",
    kDrive: "or arrows",
    kDriveVerb: "drive",
    kDrift: "handbrake / drift",
    kReset: "reset car",
    loading: "Loading…",
    start: "Start driving",
    menu: "Menu – Amund Lindstøl",
    resume: "Keep driving",
    extras: "More in the game",
    xFsTitle: "Fullscreen",
    xFs: "Use the ⛶ button in the game.",
    xMusicTitle: "Music",
    xMusic: "Original songs on the car radio – turn them on under 🔊.",
    xMpTitle: "Multiplayer",
    xMp: "Drive with a friend under 👥. No server, no account.",
    skip: "Skip to project list",
    allProjects: "All projects",
    hobbyProjects: "Hobby projects",
    hobbyProject: "Hobby project",
    projectsShort: "Projects",
    reset: "Reset",
    resetCar: "Reset car",
    counter: "{n} / {total} projects found",
    hint: "Drive into a glowing ring to open a project",
    hintDrift: "to drift",
    closeProject: "Close project",
    backToDriving: "Back to driving",
    backToList: "← All projects",
    sound: "Sound and music",
    soundTitle: "Sound",
    sfx: "Sound effects",
    music: "Music",
    nowPlaying: "Now playing",
    prevSong: "Previous song",
    nextSong: "Next song (N)",
    kMusic: "music on/off",
    kNext: "next song",
    volume: "Volume",
    showContact: "Show contact info",
    cv: "Boring CV",
    cvTitle: "CV – Amund Lindstøl",
    cvDownload: "Download PDF",
    cvBack: "← To lindstol.dev",
    cvTech: "Methods/technology",
    cvPresent: "present",
    fullscreen: "Fullscreen",
    exitFullscreen: "Exit fullscreen",
    iosTip: 'Tip: tap Share, then "Add to Home Screen", to play in fullscreen.',
    mp: "Multiplayer",
    mpAlone: "Not connected. No server: you swap two codes yourselves.",
    mpPlayers: "{n} connected",
    mpHost: "Host (make an invite)",
    mpJoin: "Join (have an invite)",
    mpMakeInvite: "Make invite code",
    mpInvite: "Send this code to your friend:",
    mpPasteAnswer: "Paste the answer code they send back:",
    mpConnect: "Connect",
    mpPasteInvite: "Paste the invite code:",
    mpMakeAnswer: "Make answer code",
    mpAnswer: "Send this code back to the host:",
    mpCopy: "Copy",
    mpCopied: "Copied!",
    mpLeave: "Disconnect",
    mpBadCode: "Invalid code",
    mpFailed: "Could not connect",
    mpUnsupported: "This browser cannot connect directly",
    mpJoined: "🏁 Player connected",
    project: "Project",
    customer: "Customer",
    period: "Period",
    now: "now",
    years: "{n} yr",
    month1: "1 mo",
    months: "{n} mo",
    featured: "One of the biggest projects",
    aboutCustomer: "About the customer",
    aboutProject: "About the project",
    roles: "Roles",
    tech: "Key tech",
    allTech: "Full tech list in the CV →",
    coreSkills: "Core skills",
    allSkills: "Full skill list in the CV →",
    role: "Full-stack developer and Tech Lead · Passion for complex problems.",
    found: "found ✓",
    hidden: "hidden in the woods",
    findAll: "Find all the glowing rings!",
    projectFound: "Project found! {n} / {total}",
    allFound: "All projects found — thanks for driving by! 🏁",
    bestDrift: "New best drift: {n}",
    bigAir: "Big air! 🚀",
    error: "Something went wrong — see the project list",
    drift: "Drift",
    lap: "Lap",
    best: "Best",
    last: "Last",
    lapTime: "Lap time {t}",
    newBest: "New record! {t}",
    missedCheckpoint: "You cut the track — lap not counted",
    wrongWay: "Wrong way!",
    trackSign: "Racing track →",
    northSign: "Projects ↑",
    hobbySign: "← Hobby projects",
    startSign: "← Start",
    driftSign: "Drift track ↓",
    emptySlot: "Open slot",
    driftLapScore: "Drift lap: {n} points ({t}, pace ×{m})",
    newBestDriftScore: "New drift track record! {n} points (pace ×{m})",
    driftCrash: "Crash! −{n} points",
    driftPts: "Points",
    garage: "Garage",
    garageTitle: "The garage",
    garageCount: "{n} / {total} cars",
    locked: "Locked",
    choose: "Choose",
    chosen: "Selected",
    newCar: "🔓 New car in the garage",
    close: "Close",
    rotate: "Turn your phone sideways for the best experience",
    musicOn: "🎵 Music on",
    musicOff: "🔇 Music off",
  },
} satisfies Record<Lang, Record<string, string>>;

export type Key = keyof (typeof STRINGS)["no"];

const LANG_KEY = "cv-drive:lang";

/** Language from ?lang=, then an old-site path (/en/...), then the saved choice, then Norwegian. */
function detect(): Lang {
  const q = new URLSearchParams(location.search).get("lang");
  if (q === "en" || q === "no") return q;
  if (/^\/en(\/|$)/.test(location.pathname)) return "en";
  if (/^\/no(\/|$)/.test(location.pathname)) return "no";
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved === "en" || saved === "no") return saved;
  } catch {
    /* ignore */
  }
  return "no";
}

export let lang: Lang = detect();
const listeners = new Set<() => void>();

export function t(
  key: Key,
  vars: Record<string, string | number> = {},
): string {
  return STRINGS[lang][key].replace(/\{(\w+)\}/g, (_, k) =>
    String(vars[k] ?? ""),
  );
}

export function setLang(l: Lang) {
  if (l === lang) return;
  lang = l;
  try {
    localStorage.setItem(LANG_KEY, l);
  } catch {
    /* ignore */
  }
  applyStatic();
  listeners.forEach((f) => f());
}

export function onLangChange(f: () => void) {
  listeners.add(f);
}

/** Fill every [data-i18n] / [data-i18n-aria] element in the static HTML. */
export function applyStatic() {
  document.documentElement.lang = lang === "no" ? "nb" : "en";
  document.title = t("title");
  document.querySelectorAll<HTMLElement>("[data-i18n]").forEach((e) => {
    e.textContent = t(e.dataset.i18n as Key);
  });
  document
    .querySelectorAll<HTMLElement>("[data-i18n-aria]")
    .forEach((e) => e.setAttribute("aria-label", t(e.dataset.i18nAria as Key)));
  document
    .querySelectorAll<HTMLButtonElement>("[data-lang]")
    .forEach((b) =>
      b.setAttribute("aria-pressed", String(b.dataset.lang === lang)),
    );
}

export function formatMonth(ym: string | undefined): string {
  if (!ym) return t("now");
  const [y, m] = ym.split("-").map(Number);
  return new Intl.DateTimeFormat(lang === "no" ? "nb-NO" : "en-GB", {
    month: "short",
    year: "numeric",
  }).format(new Date(y, (m || 1) - 1, 1));
}

/** Length of a 'YYYY-MM' period, counting both end months: "2 år 4 mnd" / "2 yr 4 mo". */
export function formatDuration(from: string, to: string | undefined): string {
  const ym = (s: string) => s.split("-").map(Number);
  const [y0, m0] = ym(from);
  const d = new Date();
  const [y1, m1] = to ? ym(to) : [d.getFullYear(), d.getMonth() + 1];
  const total = Math.max(1, (y1 - y0) * 12 + (m1 - m0) + 1);
  const y = Math.floor(total / 12);
  const m = total % 12;
  const parts: string[] = [];
  if (y) parts.push(t("years", { n: y }));
  if (m) parts.push(m === 1 ? t("month1") : t("months", { n: m }));
  return parts.join(" ");
}

export function formatTime(s: number): string {
  const m = Math.floor(s / 60);
  const sec = s - m * 60;
  return `${m}:${sec.toFixed(2).padStart(5, "0")}`;
}
