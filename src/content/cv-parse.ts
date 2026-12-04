import type { Lang } from "./types";

/**
 * Reads the CV files in ./cv/{no,en}.md.
 *
 *   ---
 *   heading: CV
 *   name: Amund Lindstøl
 *   photoAlt: Portrett av Amund
 *   projectsTitle: Prosjekter
 *   ---
 *
 *   Intro paragraphs (everything before the first "## "). Write {years}
 *   for the years of experience; src/content/experience.ts fills it in.
 *
 *   ## Fakta                  (en.md: ## Facts), shown beside the intro
 *   - Tittel | Senior fullstack-utvikler
 *
 *   ## Any other heading      shown in order, then the projects last
 *   - 2016–2019 | Bachelor i datasikkerhet
 *
 * A section is either all "- left | right" rows or ordinary Markdown text.
 * This file has no runtime imports so Node can run it directly
 * (scripts/check-content.mjs).
 */

export interface CvRow {
  label: string;
  text: string;
}

export interface CvSection {
  title: string;
  rows?: CvRow[];
  text?: string;
}

export interface CvText {
  heading: string;
  name: string;
  photoAlt: string;
  projectsTitle: string;
  intro: string;
  facts: CvRow[];
  sections: CvSection[];
}

const FIELDS = ["heading", "name", "photoAlt", "projectsTitle"] as const;
const FACTS: Record<Lang, string> = { no: "Fakta", en: "Facts" };

export function parseCv(src: string | undefined, lang: Lang): CvText {
  const where = `src/content/cv/${lang}.md`;
  const fail = (msg: string): never => {
    throw new Error(`${where}: ${msg}`);
  };
  if (src === undefined) fail("is missing");
  const lines = src!.replace(/\r\n?/g, "\n").split("\n");
  if (lines[0].trim() !== "---")
    fail('must start with a "---" frontmatter line');
  const end = lines.indexOf("---", 1);
  if (end < 0) fail('frontmatter has no closing "---" line');

  const fields: Record<string, string> = {};
  for (const [i, line] of lines.slice(1, end).entries()) {
    if (!line.trim() || line.trim().startsWith("#")) continue;
    const m = line.match(/^([A-Za-z]+):(.*)$/);
    if (!m) fail(`line ${i + 2}: expected "key: value", got "${line}"`);
    if (!(FIELDS as readonly string[]).includes(m![1]))
      fail(`unknown field "${m![1]}" (allowed: ${FIELDS.join(", ")})`);
    fields[m![1]] = m![2].trim();
  }
  for (const f of FIELDS) if (!fields[f]) fail(`missing "${f}"`);

  const intro: string[] = [];
  const raw: { title: string; body: string[] }[] = [];
  for (const line of lines.slice(end + 1)) {
    const m = line.match(/^## (.*)$/);
    if (m) raw.push({ title: m[1].trim(), body: [] });
    else (raw.length ? raw[raw.length - 1].body : intro).push(line);
  }

  const rowRe = /^[-*]\s+(.*?)\s+\|\s+(.*)$/;
  const sections: CvSection[] = raw.map(({ title, body }) => {
    const filled = body.filter((l) => l.trim());
    const rows = filled.map((l) => l.trim().match(rowRe));
    if (!filled.length) fail(`section "## ${title}" is empty`);
    if (rows.every(Boolean))
      return { title, rows: rows.map((r) => ({ label: r![1], text: r![2] })) };
    if (rows.some(Boolean))
      fail(
        `section "## ${title}" mixes "- left | right" rows with other text; use one or the other`,
      );
    return { title, text: body.join("\n").trim() };
  });

  const factsAt = sections.findIndex((s) => s.title === FACTS[lang]);
  if (factsAt < 0) fail(`missing "## ${FACTS[lang]}" section`);
  const [facts] = sections.splice(factsAt, 1);
  if (!facts.rows) fail(`"## ${FACTS[lang]}" must be "- label | value" rows`);
  if (!intro.join("").trim())
    fail('missing the intro text before the first "## " heading');

  return {
    heading: fields.heading,
    name: fields.name,
    photoAlt: fields.photoAlt,
    projectsTitle: fields.projectsTitle,
    intro: intro.join("\n").trim(),
    facts: facts.rows!,
    sections,
  };
}
