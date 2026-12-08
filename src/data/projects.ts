import { PROJECTS } from '../content';
import type { Lang, ProjectSource, ProjectText } from '../content/types';

/** A project flattened to one language — what the game and UI work with. */
export interface Project extends ProjectText {
  slug: string;
  from?: string;
  to?: string;
  size: ProjectSource['size'];
  featured?: boolean;
  hobby?: boolean;
  cover?: string;
  coverAlt?: string;
  tech?: string[];
  cvTech?: string[];
  color: string;
}

export function getProjects(lang: Lang): Project[] {
  return PROJECTS.map(({ no, en, ...rest }) => ({ ...rest, ...(lang === 'en' ? en : no), color: rest.color! }));
}
