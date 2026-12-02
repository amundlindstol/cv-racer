import { project } from '../types';

export default project({
  slug: 'eksportprosjektet',
  from: '2021-10',
  to: '2022-07',
  // 'major' = on the ring road, 'minor' = hidden further out in the woods.
  size: 'major',
  tech: ['Kotlin', 'Spring Boot', 'PostgreSQL', 'RabbitMQ', 'React', 'TypeScript', 'Kubernetes', 'Helm', 'Jenkins', 'Keycloak', 'Maskinporten', 'ID-porten', 'Grafana', 'Kibana'],
  cover: undefined,
  coverAlt: `alt`,
  no: {
    title: `Eksportprosjektet`,
    customer: `Mattilsynet`,
    customerText: `Mattilsynet er et statlig, landsdekkende forvaltingsorgan som er med på å sikre forbrukerene trygg mat og trygt drikkevann. De skal fremme folke-, plante- , fiske- og dyrehelse, miljøvennlig produksjon og etisk forsvarlig hold av fisk og dyr. Mattilsynet har også oppgaver tilknyttet kosmetikk og legemiddel og fører tilsyn med dyrehelsepersonell.

Mattilsynet sine roller er å utarbeide framlegg til, forvalte og rettlede om regelverk, føre et risikobasert tilsyn, formidle informasjon og kunnskap og ha beredskap. Mattilsynet skal gi faglege råd til Landbruks- og matdepartementet, Fiskeri- og kystdepartementet og Helse- og omsorgsdepartementet.`,
    projectText: `Eksportprosjektet er starten på et system for å forbedre innrapportering av eksport til Mattilsynet. I arbeidet flyttes funksjonalitet ut fra Mattilsynets tilsynssystem (MATS) og ut i separate applikasjoner. Applikasjonene innebærer fjerning av manuelle prosesser for forhåndsgodkjenninger og automatisering og forenkling av utstedelser av helsesertifikater for eksport. Applikasjonene ivaretar både Mattilsynets oppdrag og næringens krav til innrapportering av eksportpartier. Produktene som lages er selvstendig applikasjoner med fullstendig integrasjon med omkringliggende systemer, inkludert Mattilsynets egne slik som MATS. Den største delen av prosjektet utvikler et Minimum Viable Product (MVP) for å motta informasjon om eksportpartier dels maskinelt og dels gjennom et nytt brukergrensesnitt både for eksterne interessenter og interne ressurser hos Mattilsynet.

Den tekniske løsningen er tjenesteorientert, bygget på en moderne plattform på Kubernetes. Løsningen er utviklet i Kotlin på Spring Boot, med et brukergrensesnitt utviklet i React.`,
    roles: [
      { title: `Fullstack-utvikler`, text: `I et team på 6–7 utviklet Amund backend-løsningene i Kotlin med Spring Boot, med kommunikasjon over HTTP gjennom REST-grensesnitt. Grensesnittet bruker generisk deserialisering og serialisering, slik at samme API kan benyttes for søknad om ulike helsesertifikater. API-ene brukes både av eksterne næringsaktører, autentisert via Maskinporten, og av Mattilsynets interne saksbehandlere i eget saksbehandlingssystem. Versjonering er løst med expand-contract for interne API-er og eksplisitt versjonering av eksterne.

Amund stod for datamodelleringen og brukte PostgreSQL gjennom hele systemet, med indeksering og jsonb for ustrukturerte data på tvers av ulike sertifikatsøknader. Han utviklet en egen hendelsesbasert arkitektur på PostgreSQL, med polling, retry og tilstandshåndtering som skiller innsending av søknader fra behandlingen av dem, og integrerte den mot RabbitMQ. Feilhåndtering ble løst med varsling og en egenutviklet retry-mekanisme. Resultatet var automatisk behandling av søknader om eksportsertifikater.

Systemet testes med enhetstester i JUnit, modulbaserte integrasjonstester med RestAssured og integrasjonstester mellom systemer, og Amund jobbet testdrevet. API-ene dokumenteres automatisk med Swagger.

Amund har utviklet frontend-løsningene i TypeScript med React. Han har brukt Redux for håndtering av state, React Hook Form for skjema og React Router for ruting. Brukervennlighet var et fokus, og styling ble i hovedsak gjort med styled-components og standard CSS. Brukergrensesnittet testes med Jest og bruker en reactive spring gateway for å nå backenden.

Amund utviklet også et avgiversystem som gjør at en virksomhet kan representere andre når dette er delegert i Altinn.` },
      { title: `DevSecOps`, text: `Amund bygde leveransepipelinen med Gradle og Jenkins. Den bygger Docker-images som deployes på Kubernetes (Helm), gitt at pipelinen passerer test- og sikkerhetskrav. Systemet overvåkes med Grafana og Kibana på Elasticsearch.

Autentisering til løsningen skjer med OAuth 2.0 og JWT-tokens gjennom Keycloak, med integrasjon mot fellesløsninger som Maskinporten og ID-porten.

Teamet jobbet smidig med kort vei til produksjon og fulgte DevOps-prinsippene. Et stort fokus på å prioritere QA og holde Jira oppdatert var til stor hjelp for å holde flyten og smidigheten oppe. Confluence ble brukt til å dokumentere overordnet arkitektur og viktige avgjørelser. Prosjektet skulle først benytte en mikrotjenestearkitektur, men det ble faset ut til fordel for en vertikal arkitektur med isolerte mikrodomener som eventuelt kan trekkes ut i mindre applikasjoner. Dette ble gjort for å redusere vedlikeholdskostnadene.` },
    ],
  },
  en: {
    title: `The export project`,
    customer: `Norwegian Food Safety Authority`,
    customerText: `The Norwegian Food Safety Authority is a governmental, nationwide administrative body that contributes to ensuring consumers safe food and safe drinking water. They promote public health, plant health, fish health, and animal health, environmentally friendly production, and ethically responsible care of fish and animals. The Norwegian Food Safety Authority also has responsibilities related to cosmetics and medicines and supervises veterinary professionals.

The roles of the Norwegian Food Safety Authority are to develop proposals for, manage and guide about regulations, conduct risk-based supervision, communicate information and knowledge, and maintain preparedness. The Norwegian Food Safety Authority shall provide expert advice to the Ministry of Agriculture and Food, the Ministry of Fisheries and Coastal Affairs, and the Ministry of Health and Care Services.`,
    projectText: `The export project marks the beginning of a system to improve the reporting of exports to the Norwegian Food Safety Authority. In this effort, functionality is being moved out of the Food Safety Authority's supervision system (MATS) and into separate applications. These applications involve the removal of manual processes for pre-approvals and the automation and simplification of issuing health certificates for export. The applications take into account both the Norwegian Food Safety Authority's mission and the industry's requirements for reporting export consignments. The products being created are standalone applications with full integration with surrounding systems, including the Food Safety Authority's own, such as MATS. The largest part of the project is developing a Minimum Viable Product (MVP) to receive information about export consignments partly mechanically and partly through a new user interface for both external stakeholders and internal resources at the Norwegian Food Safety Authority.

The technical solution is service-oriented, built on a modern platform on Kubernetes. The solution is developed in Kotlin on Spring Boot, with a user interface developed in React.`,
    roles: [
      { title: `Full-stack developer`, text: `In a team of 6–7, Amund developed the backend in Kotlin with Spring Boot, communicating over HTTP through REST interfaces. The interface uses generic deserialization and serialization, so the same API can be used to apply for different health certificates. The APIs are used both by external businesses, authenticated through Maskinporten, and by the Food Safety Authority's own caseworkers in their case-handling system. Versioning uses expand-contract for internal APIs and explicit versioning for external ones.

Amund owned the data modelling and used PostgreSQL throughout the system, with indexing and jsonb for unstructured data across the different certificate applications. He built an event-based architecture on PostgreSQL, with polling, retries and state handling that separates receiving applications from processing them, and integrated it with RabbitMQ. Errors are handled with alerting and a custom retry mechanism. The result was automatic processing of export certificate applications.

The system is tested with unit tests in JUnit, module-level integration tests with RestAssured and integration tests between systems, and Amund worked test-driven. The APIs are documented automatically with Swagger.

Amund built the frontend in TypeScript with React, using Redux for state, React Hook Form for forms and React Router for routing. Usability was a focus, and styling was mainly done with styled-components and plain CSS. The UI is tested with Jest and reaches the backend through a reactive Spring gateway.

Amund also built a delegation system that lets a business act on behalf of others when this has been delegated in Altinn.` },
      { title: `DevSecOps`, text: `Amund built the delivery pipeline with Gradle and Jenkins. It builds Docker images that are deployed to Kubernetes (Helm), provided the pipeline passes test and security requirements. The system is monitored with Grafana and Kibana on Elasticsearch.

Authentication uses OAuth 2.0 and JWT tokens through Keycloak, integrated with the national common services Maskinporten and ID-porten.

The team worked agile with a short path to production and followed DevOps principles. A strong focus on prioritising QA and keeping Jira up to date helped keep the flow going. Confluence was used to document the overall architecture and key decisions. The project first set out to use microservices, but moved to a vertical architecture with isolated micro-domains that can later be split into smaller applications. This was done to lower maintenance costs.` },
    ],
  },
});
