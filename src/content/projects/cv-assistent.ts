import { project } from '../types';

export default project({
  slug: 'cv-assistent',
  from: '2025-01',
  to: '2025-05',
  // 'major' = on the ring road, 'minor' = hidden further out in the woods.
  size: 'major',
  tech: ['Kotlin', 'Spring Boot', 'Spring AI', 'Azure OpenAI', 'LLM / RAG', 'Vector embeddings', 'Cosmos DB', 'SvelteKit', 'Tailwind CSS', 'Terraform', 'OAuth 2.0 / OIDC'],
  cover: undefined,
  coverAlt: `alt`,
  no: {
    title: `CV-Assistent`,
    customer: `Webstep`,
    customerText: ``,
    projectText: `CV-Assistent er en innovativ løsning utviklet for å effektivisere og forbedre Websteps anbudsprosesser. Systemet bruker avansert kunstig intelligens for å analysere og presentere konsulentenes kompetanse på en målrettet og skreddersydd måte for hver enkelt anbudsforespørsel. Ved å utnytte blant annet OpenAI's GPT-modeller sammen med sofistikerte embeddings-teknikker, hjelper løsningen salgsteamet med å identifisere og fremheve de mest relevante kvalifikasjonene hos konsulentene. Systemet automatiserer også tidkrevende oppgaver som generering av kravmatriser og søknadstekster, noe som betydelig effektiviserer anbudsprosessen.`,
    roles: [
      { title: `Fullstack-utvikler`, text: `Amund hadde en nøkkelrolle i utviklingen av CV-Assistent hvor han designet og implementerte en moderne skyarkitektur i Azure Cloud. Han etablerte en robust infrastruktur ved hjelp av Terraform og bygget en skalerbar backend med Kotlin og Spring Boot, kombinert med en responsiv frontend i SvelteKit og Tailwind. For å håndtere de komplekse datakravene implementerte han Azure CosmosDB NoSQL, som viste seg særlig effektiv for lagring og prosessering av ustrukturerte data og embeddings.

I kjernen av systemet utviklet Amund avanserte integrasjoner mot Nasjonalbibliotekets- og Azure AI's-modeller gjennom Spring AI og Azure AI. Han implementerte et sofistikert CV-analysesystem som bruker embeddings-teknologi for optimal KNN søk og kategorisering av konsulentenes kompetanse. For å sikre kontinuerlig oppdaterte data, designet han en automatisert synkroniseringsløsning mot Flowcase med både schedulerte CRON-jobber og mulighet for manuell oppdatering fra frontend. Dette ble supplert med et innovativt system for dynamisk rollemigrasjon som effektivt reduserer og optimaliserer datasettene.

En sentral del av Amunds bidrag var utviklingen av en avansert søkemotor som muliggjør presis matching mellom stillingskrav og kandidatkompetanse. Han implementerte intelligent kategorisering av konsulentroller og utviklet funksjonalitet for dynamisk generering av skreddersydde CV-er og kravmatriser tilpasset spesifikke anbud. Gjennom hele utviklingsprosessen demonstrerte han en unik evne til å kombinere teknisk ekspertise med forretningsforståelse, noe som resulterte i en løsning som markant forbedret effektiviteten i Websteps anbudsprosesser.` },
    ],
  },
  en: {
    title: `CV Assistant`,
    customer: `Webstep`,
    customerText: ``,
    projectText: `CV Assistant is an innovative solution developed to streamline and improve Webstep's proposal processes. The system uses advanced artificial intelligence to analyze and present the consultants' expertise in a targeted and customized manner for each individual request for proposal. By leveraging, among other things, OpenAI's GPT models along with sophisticated embedding techniques, the solution assists the sales team in identifying and highlighting the most relevant qualifications of the consultants. The system also automates time-consuming tasks such as generating requirement matrices and application texts, which significantly streamlines the proposal process.`,
    roles: [
      { title: `Full-stack developer`, text: `Amund played a key role in the development of CV-Assistant where he designed and implemented a modern cloud architecture in Azure Cloud. He established a robust infrastructure using Terraform and built a scalable backend with Kotlin and Spring Boot, combined with a responsive frontend in SvelteKit and Tailwind. To handle the complex data requirements, he implemented Azure CosmosDB NoSQL, which proved particularly effective for storing and processing unstructured data and embeddings.

At the core of the system, Amund developed advanced integrations with the National Library's and Azure AI's models through Spring AI and Azure AI. He implemented a sophisticated CV analysis system that uses embeddings technology for optimal KNN search and categorization of consultants' competencies. To ensure continuously updated data, he designed an automated synchronization solution against Flowcase with both scheduled CRON jobs and the option for manual updating from the frontend. This was supplemented with an innovative system for dynamic role migration that effectively reduces and optimizes the datasets.

A central part of Amund's contribution was the development of an advanced search engine that enables precise matching between job requirements and candidate competencies. He implemented intelligent categorization of consultant roles and developed functionality for dynamic generation of tailored resumes and requirement matrices adapted to specific tenders. Throughout the development process, he demonstrated a unique ability to combine technical expertise with business understanding, which resulted in a solution that significantly improved the efficiency of Webstep's bidding processes.` },
    ],
  },
});
