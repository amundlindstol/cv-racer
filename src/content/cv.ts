import { parseCv } from './cv-parse';
import { withYears } from './experience';

/** The CV texts in ./cv/{no,en}.md, with `{years}` filled in. The projects come from ./projects, like the game's. */
const files = import.meta.glob<string>('./cv/*.md', { query: '?raw', import: 'default', eager: true });

const fill = (src: string | undefined, lang: 'no' | 'en') => (src === undefined ? src : withYears(src, lang));

export const CV = {
  no: parseCv(fill(files['./cv/no.md'], 'no'), 'no'),
  en: parseCv(fill(files['./cv/en.md'], 'en'), 'en'),
};
