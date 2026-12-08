export type Lang = 'no' | 'en';

export interface ProjectText {
  title: string;
  customer: string;
  /** Optional one-liner shown under the title. */
  tagline?: string;
  /** Markdown: paragraphs, `- lists`, **bold**, *italic*, [links](https://…). */
  customerText: string;
  projectText: string;
  roles: { title: string; text: string }[];
}

export interface ProjectSource {
  slug: string;
  /** 'YYYY-MM'. Hobby projects have no dates. */
  from?: string;
  /** 'YYYY-MM', or undefined while ongoing. */
  to?: string;
  /** 'major' sits on the ring road; 'minor' is hidden further out. */
  size: 'major' | 'minor';
  /** One of the biggest projects: starred in the project list. */
  featured?: boolean;
  /** Made in my spare time: sits on the hobby road in the west and has no customer or dates. */
  hobby?: boolean;
  /** Path under public/, e.g. 'covers/my-project.jpg'. */
  cover?: string;
  coverAlt?: string;
  /** The few (at most 4) most relevant technologies, shown as chips on the project page. */
  tech?: string[];
  /** Full technology list for the CV; falls back to tech. */
  cvTech?: string[];
  /** Optional accent colour, otherwise picked from the palette. */
  color?: string;
  no: ProjectText;
  en: ProjectText;
}
