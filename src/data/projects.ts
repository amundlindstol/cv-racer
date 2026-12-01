/**
 * Project data layer.
 *
 * The game only depends on the `Project` shape below. Right now it uses the
 * local placeholder list; once the API exists, set `VITE_PROJECTS_API_URL`
 * (e.g. in `.env.local`) and adjust `mapApiProject` to the real response.
 */

export interface Project {
  slug: string;
  title: string;
  tagline: string;
  role?: string;
  period?: string;
  client?: string;
  description: string;
  tags: string[];
  /** Link to the full case page. */
  url?: string;
  /** Accent colour used for the zone beacon and card. */
  color?: string;
}

const SITE = 'https://lindstol.dev/en/project/';

// TODO: replace with real data from the API. These are placeholders so the
// world has something to show while the API is being built.
export const PLACEHOLDER_PROJECTS: Project[] = [
  {
    slug: 'nettlosninger',
    title: 'Nettløsninger',
    tagline: 'Placeholder — project summary from the API goes here',
    role: 'Fullstack developer',
    period: '20XX – 20XX',
    client: 'Client name',
    description:
      'This card will show the full project description once the API is connected. It supports a few paragraphs of text, a role, period, client and technology tags.',
    tags: ['TypeScript', 'React', 'Next.js'],
    url: SITE + 'nettlosninger',
  },
  {
    slug: 'project-2',
    title: 'Project two',
    tagline: 'Placeholder project',
    role: 'Tech lead',
    period: '20XX',
    description: 'Placeholder description. Replace with data from the API.',
    tags: ['Kotlin', 'Spring Boot', 'Azure'],
  },
  {
    slug: 'project-3',
    title: 'Project three',
    tagline: 'Placeholder project',
    role: 'Frontend developer',
    period: '20XX',
    description: 'Placeholder description. Replace with data from the API.',
    tags: ['Vue', 'Design system'],
  },
  {
    slug: 'project-4',
    title: 'Project four',
    tagline: 'Placeholder project',
    role: 'Developer',
    period: '20XX',
    description: 'Placeholder description. Replace with data from the API.',
    tags: ['Node.js', 'PostgreSQL'],
  },
  {
    slug: 'project-5',
    title: 'Project five',
    tagline: 'Placeholder project',
    role: 'Architect',
    period: '20XX',
    description: 'Placeholder description. Replace with data from the API.',
    tags: ['AWS', 'Terraform'],
  },
  {
    slug: 'project-6',
    title: 'Project six',
    tagline: 'Placeholder project',
    role: 'Developer',
    period: '20XX',
    description: 'Placeholder description. Replace with data from the API.',
    tags: ['three.js', 'WebGL'],
  },
];

const PALETTE = ['#ff6b35', '#2ec4b6', '#ffbf00', '#e84855', '#5b8cff', '#9b5de5', '#00bb6e', '#f15bb5'];

/** Map one item from the (future) API response to a Project. Adjust when the API exists. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function mapApiProject(raw: any): Project {
  return {
    slug: String(raw.slug ?? raw.id),
    title: String(raw.title ?? raw.name ?? 'Untitled'),
    tagline: String(raw.tagline ?? raw.summary ?? ''),
    role: raw.role,
    period: raw.period,
    client: raw.client ?? raw.customer,
    description: String(raw.description ?? ''),
    tags: Array.isArray(raw.tags ?? raw.technologies) ? (raw.tags ?? raw.technologies).map(String) : [],
    url: raw.url ?? (raw.slug ? SITE + raw.slug : undefined),
    color: raw.color,
  };
}

export async function loadProjects(): Promise<Project[]> {
  const url = import.meta.env.VITE_PROJECTS_API_URL as string | undefined;
  let list = PLACEHOLDER_PROJECTS;
  if (url) {
    try {
      const res = await fetch(url, { headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      const items = Array.isArray(json) ? json : (json.items ?? json.projects ?? json.data ?? []);
      if (items.length) list = items.map(mapApiProject);
    } catch (err) {
      console.warn('Could not load projects from API, using placeholders', err);
    }
  }
  // The map has room for roughly 4–10 project spots.
  return list.slice(0, 10).map((p, i) => ({ ...p, color: p.color ?? PALETTE[i % PALETTE.length] }));
}
