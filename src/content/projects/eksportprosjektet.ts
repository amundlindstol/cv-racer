import { project } from '../types';

export default project({
  slug: 'eksportprosjektet',
  from: '2021-10',
  to: '2022-07',
  // 'major' = on the ring road, 'minor' = hidden further out in the woods.
  size: 'major',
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
      { title: `DevSecOps`, text: `Amund har utviklet backend-løsningene i Kotlin med Spring Boot, med kommunikasjon over HTTP gjennom REST-grensesnitt. Grensesnittet bruker en generisk deserialisering og serialisering for å kunne benytte samme api for søknad om ulike helsesertifikater. Det ble også utviklet en egen hendelsesbasert arkitektur med PostgreSQL samtidig som det ble integrert mot RabbitMQ.

Systemet testes med enhetstester gjennom JUnit, modulbasert integrasjonstester ved RestAssured, samt integrasjonstester mellom systemer. Det dokumenteres for brukere gjennom automatisk generert dokumentasjon gjennom Swagger. Det bygges med Gradle og Jenkins inn i Docker-images som deployes på Kubernetes, gitt at pipelinen passerer testing- og sikkerhetskrav. Postgres ble brukt som database i dette prosjektet.

Amund har utviklet på frontend-løsningene i JavaScript med React. Han har brukt Redux for håndtering av state, React Hook Form for håndtering av skjema og React Router for ruting. Brukervennlighet var et fokus, og styling ble i hovedsak gjennomført med styled-components og standard CSS. Brukergrensesnittet testes ved bruk av Jest. Brukergrensesnittet bruker en reactive spring gateway for å nå backenden.

Autentisering til løsningen skjer med OAuth 2.0 og JWT tokens gjennom Keycloak, med integrasjon til tredjeparter som Maskinporten og ID-Porten. Det måtte også lages et avgiversystem som gjorde at en virksomhet kunne velge å representere andre dersom dette ble delegert i Altinn. Systemet overvåkes gjennom bruk av Grafana og Kibana med ElasticSearch.

Teamet har jobbet smidig med kort vei til produksjon og fulgt DevOps prinsippene. Et stort fokus på å prioritere QA og holde Jira oppdatert har vært til stor hjelp for å holde flyten og smidigheten oppe. Det var viktig for prosjektet å bruke Confluence for å få dokumentert overordnet arkitektur og viktige avgjørelser. Prosjektet skulle initielt benytte en mikrotjenestearkitektur, men det ble faset ut til fordel for en vertikal arkitektur med isolerte mikrodomener, som eventuelt kunne dras ut i mindre applikasjoner. Dette ble gjort for å minimere vedlikehold.` },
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
      { title: `DevSecOps`, text: `Amund has developed the backend solutions in Kotlin with Spring Boot, with communication over HTTP through a REST interface. The interface uses generic deserialization and serialization to enable the use of the same API for applications for various health certificates. An event-based architecture was also developed with PostgreSQL while integrating with RabbitMQ.

The system is tested with unit tests through JUnit, module-based integration tests using RestAssured, as well as integration tests between systems. It is documented for users through automatically generated documentation via Swagger. It is built with Gradle and Jenkins into Docker images that are deployed on Kubernetes, provided that the pipeline passes testing and security requirements. Postgres was used as the database in this project.

Amund has developed the frontend solutions in JavaScript using React. He has used Redux for state management, React Hook Form for form handling, and React Router for routing. Usability was a focus, and styling was primarily done with styled-components and standard CSS. The user interface is tested using Jest. The user interface uses a reactive spring gateway to access the backend.

Authentication to the solution is done with OAuth 2.0 and JWT tokens through Keycloak, with integration to third parties such as Maskinporten and ID-Porten. A donor system also had to be created to allow a business to choose to represent others if this was delegated in Altinn. The system is monitored using Grafana and Kibana with ElasticSearch.

The team has worked agilely with a short path to production and followed the DevOps principles. A major focus on prioritizing QA and keeping Jira updated has been of great help in maintaining the flow and agility. It was important for the project to use Confluence to document the overarching architecture and key decisions. The project was initially supposed to use a microservices architecture, but this was phased out in favor of a vertical architecture with isolated microdomains, which could potentially be extracted into smaller applications. This was done to minimize maintenance.` },
    ],
  },
});
