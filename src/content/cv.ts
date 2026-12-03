import { parseCv } from './cv-parse';

/** The CV texts in ./cv/{no,en}.md. The projects come from ./projects, like the game's. */
const files = import.meta.glob<string>('./cv/*.md', { query: '?raw', import: 'default', eager: true });

export const CV = {
  no: parseCv(files['./cv/no.md'], 'no'),
  en: parseCv(files['./cv/en.md'], 'en'),
};
