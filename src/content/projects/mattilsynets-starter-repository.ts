import { project } from '../types';

export default project({
  slug: 'mattilsynets-starter-repository',
  from: '2021-09',
  to: '2021-10',
  // 'major' = on the ring road, 'minor' = hidden further out in the woods.
  size: 'major',
  tech: ['Kotlin', 'Spring Boot', 'Spring Security', 'PostgreSQL', 'Flyway', 'Docker', 'Keycloak', 'OAuth 2.0', 'Swagger'],
  cover: undefined,
  coverAlt: ``,
  no: {
    title: `Mattilsynets starter repository`,
    customer: `Mattilsynet`,
    customerText: `Mattilsynet er et statlig, landsdekkende forvaltingsorgan som er med på å sikre forbrukerene trygg mat og trygt drikkevann. De skal fremme folke-, plante- , fiske- og dyrehelse, miljøvennlig produksjon og etisk forsvarlig hold av fisk og dyr. Mattilsynet har også oppgaver tilknyttet kosmetikk og legemiddel og fører tilsyn med dyrehelsepersonell.

Mattilsynet sine roller er å utarbeide framlegg til, forvalte og rettlede om regelverk, føre et risikobasert tilsyn, formidle informasjon og kunnskap og ha beredskap. Mattilsynet skal gi faglege råd til Landbruks- og matdepartementet, Fiskeri- og kystdepartementet og Helse- og omsorgsdepartementet.`,
    projectText: `Mattilsynets starter repository er et template som inneholder et oppsett av spring security, token validering og håndtering, logging, pipeline, docker, profile properties, exception handling, mappestruktur, eksempelkode og dokumentasjon på alt innholdet. Prosjektet gjør det enkelt å opprette en ny microservice ved å følge en guide i dokumentasjonen.`,
    roles: [
      { title: `Backend-utvikler`, text: `Amund jobbet hovedsakelig selvstendig med oppgaven, og hadde ansvaret for å legge et solid grunnlag for utvikling på ny plattform. Siden samtlige på teamet ikke hadde erfaring med programmering i Kotlin var Amund også nødt til å sette seg inn i språket på egenhånd. Etter fullført utvikling av første versjon holdt han også en presentasjon av prosjektet.

Amund hadde ansvar for å sette opp en grunnpillar for videre utvikling med spring security, token validering og håndtering, logging, pipeline, Jenkinsfile, Dockerfile, profile properties, exception handling, testing, mappestruktur, eksempelkode som REST-kall med feign, javadoc, open-api og dokumentasjon av alt innholdet.` },
    ],
  },
  en: {
    title: `The Food Safety Authority's starter repository`,
    customer: `Norwegian Food Safety Authority`,
    customerText: `The Norwegian Food Safety Authority is a national government agency involved in ensuring that consumers have access to safe food and drinking water. They promote public health, plant health, fish health, and animal health, as well as environmentally friendly production and ethically responsible care of fish and animals. The Norwegian Food Safety Authority also has responsibilities related to cosmetics and medicines and supervises veterinary professionals.

Mattilsynet sine roller er å utarbeide framlegg til, forvalte og rettlede om regelverk, føre et risikobasert tilsyn, formidle informasjon og kunnskap og ha beredskap. Mattilsynet skal gi faglege råd til Landbruks- og matdepartementet, Fiskeri- og kystdepartementet og Helse- og omsorgsdepartementet.`,
    projectText: `The Norwegian Food Safety Authority's starter repository is a template that contains a setup of spring security, token validation and handling, logging, pipeline, docker, profile properties, exception handling, directory structure, sample code, and documentation on all content. The project makes it easy to create a new microservice by following a guide in the documentation.`,
    roles: [
      { title: `Backend developer`, text: `Amund worked primarily independently on the task, and was responsible for laying a solid foundation for development on a new platform. Since none of the team members had experience with programming in Kotlin, Amund also had to learn the language on his own. After completing the development of the first version, he also gave a presentation of the project.

Amund was responsible for establishing a foundation for further development with spring security, token validation and management, logging, pipeline, Jenkinsfile, Dockerfile, profile properties, exception handling, testing, directory structure, sample code such as REST calls with feign, javadoc, open-api, and documentation of all the content.` },
    ],
  },
});
