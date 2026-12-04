import { withYears } from './experience';

/**
 * Profile shown on the intro card and at the top of the project list.
 * Source: the CV. Tech names are the same in both languages.
 */
export const PROFILE = {
  /** Short list for the intro card. */
  top: ['Kotlin', 'Java', 'Spring Boot', 'TypeScript', 'React / Next.js', 'Kubernetes', 'GCP / Azure', 'OAuth 2.0'],
  groups: [
    { no: 'Backend', en: 'Backend', items: ['Kotlin', 'Java', 'Spring Boot', 'Ktor', 'PostgreSQL', 'REST', 'GraphQL', 'RabbitMQ'] },
    { no: 'Frontend', en: 'Frontend', items: ['TypeScript', 'React', 'Next.js', 'SvelteKit', 'WCAG'] },
    { no: 'Sky og drift', en: 'Cloud & DevOps', items: ['Kubernetes', 'Helm', 'Docker', 'GCP / NAIS', 'Azure', 'Terraform', 'GitHub Actions', 'Grafana'] },
    { no: 'Sikkerhet', en: 'Security', items: ['OAuth 2.0 / OIDC', 'Maskinporten', 'ID-porten', 'Entra ID', 'Keycloak'] },
    { no: 'KI', en: 'AI', items: ['Spring AI', 'Azure OpenAI', 'RAG'] },
  ],
  no: {
    summary: withYears(
      'Fullstack-utvikler og Tech Lead med rundt {years} års erfaring, mest med Kotlin og Java i offentlig sektor (NAV, Mattilsynet). Security Champion, opptatt av TDD, universell utforming og trygge leveranser til Kubernetes.',
      'no',
    ),
    facts: [
      ['Utdanning', 'Bachelor i datasikkerhet, Universitetet i Bergen (2016–2019)'],
      ['Sertifisering', 'AWS Certified Cloud Practitioner (2022)'],
    ],
  },
  en: {
    summary: withYears(
      'Full-stack developer and Tech Lead with about {years} years of experience, mostly Kotlin and Java in the Norwegian public sector (NAV, the Norwegian Food Safety Authority). Security Champion who cares about TDD, accessibility and safe delivery to Kubernetes.',
      'en',
    ),
    facts: [
      ['Education', 'BSc in Information Security, University of Bergen (2016–2019)'],
      ['Certification', 'AWS Certified Cloud Practitioner (2022)'],
    ],
  },
} as const;
