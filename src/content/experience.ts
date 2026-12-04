import type { Lang } from './types';

/**
 * Years of experience, counted from the first job (Buypass, June 2019), so
 * the texts never go stale. Write `{years}` in a text where the number goes:
 * "rundt {years} års erfaring" → "rundt sju og et halvt års erfaring".
 *
 * No runtime imports: vite.config.ts uses this for index.html at build time.
 */
export const CAREER_START = { year: 2019, month: 6 };

/** Whole half years since CAREER_START, rounded down (7.5, 8, 8.5 …). */
export function yearsOfExperience(now = new Date()): number {
  const months = (now.getFullYear() - CAREER_START.year) * 12 + (now.getMonth() + 1 - CAREER_START.month);
  return Math.max(0, Math.floor(months / 6) / 2);
}

const WORDS: Record<Lang, string[]> = {
  no: ['null', 'ett', 'to', 'tre', 'fire', 'fem', 'seks', 'sju', 'åtte', 'ni', 'ti', 'elleve', 'tolv', 'tretten', 'fjorten', 'femten', 'seksten', 'sytten', 'atten', 'nitten', 'tjue'],
  en: ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'],
};

/** "sju og et halvt" / "seven and a half"; digits past twenty. */
export function yearsInWords(lang: Lang, now = new Date()): string {
  const y = yearsOfExperience(now);
  const whole = Math.floor(y);
  const word = WORDS[lang][whole] ?? String(whole);
  if (y === whole) return word;
  return lang === 'no' ? `${word} og et halvt` : `${word} and a half`;
}

/** Fills in every `{years}` in a text. */
export function withYears(text: string, lang: Lang, now = new Date()): string {
  return text.replace(/\{years\}/g, yearsInWords(lang, now));
}
