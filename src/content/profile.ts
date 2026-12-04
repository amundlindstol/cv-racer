import { withYears } from "./experience";

/**
 * Profile shown on the intro card and at the top of the project list.
 * Source: the CV. Tech names are the same in both languages.
 */
export const PROFILE = {
  /** The handful shown on the intro card. */
  top: [
    "Kotlin",
    "Java",
    "Spring Boot",
    "Next.js",
    "SvelteKit",
    "TypeScript",
    "Kubernetes",
    "GCP",
    "Enonic XP",
    "PostgreSQL",
  ],
  /** A few key ones per area for the project list; the full list is in the CV (src/content/cv). */
  groups: [
    {
      no: "Backend",
      en: "Backend",
      items: ["Kotlin", "Java", "Spring Boot", "Enonic XP"],
    },
    {
      no: "Frontend",
      en: "Frontend",
      items: ["TypeScript", "Next.js", "SvelteKit", "React"],
    },
    {
      no: "Database",
      en: "Database",
      items: ["PostgreSQL", "Oracle"],
    },

    {
      no: "Sky og drift",
      en: "Cloud & DevOps",
      items: ["Kubernetes", "GCP", "Azure", "Terraform"],
    },
    {
      no: "Sikkerhet",
      en: "Security",
      items: ["OAuth 2.0 / OIDC", "Maskinporten", "ID-porten", "Keycloak"],
    },
    {
      no: "KI",
      en: "AI",
      items: [
        "Spring AI",
        "Azure OpenAI",
        "RAG",
        "Claude Code",
        "Github Copilot",
      ],
    },
  ],
  no: {
    summary: withYears(
      "Fullstack-utvikler og Tech Lead med rundt {years} års erfaring, mest med Kotlin og Java i offentlig sektor (NAV, Mattilsynet). Security Champion, opptatt av TDD, universell utforming og trygge leveranser til Kubernetes.",
      "no",
    ),
    facts: [
      [
        "Utdanning",
        "Bachelor i datasikkerhet, Universitetet i Bergen (2016–2019)",
      ],
      ["Sertifisering", "AWS Certified Cloud Practitioner (2022)"],
    ],
  },
  en: {
    summary: withYears(
      "Full-stack developer and Tech Lead with about {years} years of experience, mostly Kotlin and Java in the Norwegian public sector (NAV, the Norwegian Food Safety Authority). Security Champion who cares about TDD, accessibility and safe delivery to Kubernetes.",
      "en",
    ),
    facts: [
      [
        "Education",
        "BSc in Information Security, University of Bergen (2016–2019)",
      ],
      ["Certification", "AWS Certified Cloud Practitioner (2022)"],
    ],
  },
} as const;
