import { project } from '../types';

export default project({
  slug: 'syntetisk-testdata',
  from: '2021-06',
  to: '2021-09',
  // 'major' = on the ring road, 'minor' = hidden further out in the woods.
  size: 'major',
  tech: ['Python', 'SQLAlchemy', 'Oracle', 'PostgreSQL', 'Docker', 'PyTest', 'GDPR'],
  cover: undefined,
  coverAlt: `alt`,
  no: {
    title: `Syntetisk testdata`,
    customer: `Mattilsynet`,
    customerText: `Mattilsynet er et statlig, landsdekkende forvaltingsorgan som er med på å sikre forbrukerene trygg mat og trygt drikkevann. De skal fremme folke-, plante- , fiske- og dyrehelse, miljøvennlig produksjon og etisk forsvarlig hold av fisk og dyr. Mattilsynet har også oppgaver tilknyttet kosmetikk og legemiddel og fører tilsyn med dyrehelsepersonell.

Mattilsynet sine roller er å utarbeide framlegg til, forvalte og rettlede om regelverk, føre et risikobasert tilsyn, formidle informasjon og kunnskap og ha beredskap. Mattilsynet skal gi faglege råd til Landbruks- og matdepartementet, Fiskeri- og kystdepartementet og Helse- og omsorgsdepartementet.`,
    projectText: `Løsningen er et system for syntetisk testdata. Systemet gir muligheter for å bytte ut produksjonsdata til fordel for GDPR-vennlig testdata til bruk under testing og utvikling. Systemet ble laget for Mattilsynet og er kompatibelt med Mattilsynets tilsynssystem (MATS).

Metodikken bygger på å populere en tom database med generert data som opprettholder begrensninger i database samt begrensninger i MATS. Systemet er ikke laget med bruk av AI grunnet den komplekse databasestrukturen og skranker i MATS som ofte er kontekstbasert og ikke kan observeres i databaseskranker.

Systemet er utviklet med muligheter for å koble på AI/ML og/eller tredjeparts-API'er som syntetisk folkeregister, for genereringen av syntetiske data. Systemet er første del av et større prosjekt for å bytte ut all produksjonsdata med anonymisert testdata hos Mattilsynet. Det har tidligere blitt syntetisert testdata for domenet Vannverk. I denne iterasjonen ble det utviklet testdata for husdyrregisteret. Ved videre utvikling av prosjektet vil flere domener inkluderes i systemet.`,
    roles: [
      { title: `Backend-utvikler`, text: `Amund har utviklet et system for å generere syntetiske testdata for husdyrregisteret i Mattilsynet. Husdyrregisteret er et av de største domene i Mattilsynet og berører mange av de sentrale objektene i Mattilsynets database. Rollen som utvikler innebar å utforme oppgavene og løsningene fra et teknisk standpunkt, samt ta del i alle beslutninger/avklaringer rundt hvordan løsningen skal se ut. Arbeidet ble utført sammen med én annen utvikler, noe som åpnet muligheten for å være ekstremt smidig og benytte lengre sesjoner med parprogrammering.

Teknologien bygger på ORM-biblioteket SQLAlchemy i python 3.8 og benytter seg av et factory-design i en IoC-container hvor spesifikasjoner for generering enkelt kan settes av brukeren. Den genererte dataen kjøres gjennom flere validatorer som forkaster data som ikke er gyldige for persistering. Systemet er også laget med funksjonalitet for å spinne opp ett lett Oracle docker image som kopierer og installerer nødvendige drivere, scripts og flywayscript. Docker imaget som ble opprettet ble tilrettelagt og klargjort for å kunne deployes til kubernetes gjennom Jenkins. Systemet inkluderer et adapter-design for generering og konvertering av testdata til bruk av tredjeparts leverandører som kan ha interesse generert testdata. Kildekode og versjonskontroll ble håndtert gjennom Git og Bitbucket.` },
    ],
  },
  en: {
    title: `Synthetic test data`,
    customer: `Norwegian Food Safety Authority`,
    customerText: `The Norwegian Food Safety Authority is a governmental, nationwide regulatory body that contributes to ensuring consumers safe food and drinking water. They promote public health, plant health, fish health, and animal health, environmentally friendly production, and ethically responsible care of fish and animals. The Norwegian Food Safety Authority also has responsibilities related to cosmetics and medicines and supervises veterinary personnel.

The roles of the Norwegian Food Safety Authority are to develop proposals for, manage and guide about regulations, conduct risk-based supervision, communicate information and knowledge, and maintain preparedness. The Norwegian Food Safety Authority shall provide expert advice to the Ministry of Agriculture and Food, the Ministry of Fisheries and Coastal Affairs, and the Ministry of Health and Care Services.`,
    projectText: `The solution is a system for synthetic test data. The system provides the ability to replace production data with GDPR-friendly test data for use during testing and development. The system was created for the Norwegian Food Safety Authority and is compatible with the Norwegian Food Safety Authority's supervision system (MATS).

The methodology is based on populating an empty database with generated data that maintains constraints in the database as well as constraints in MATS. The system is not created using AI due to the complex database structure and limitations in MATS that are often context-based and cannot be observed in database constraints.

The system has been developed with capabilities to integrate AI/ML and/or third-party APIs such as a synthetic national registry, for the generation of synthetic data. The system is the first part of a larger project to replace all production data with anonymized test data at the Norwegian Food Safety Authority. Synthetic test data for the Waterworks domain has previously been generated. In this iteration, test data for the livestock registry was developed. As the project continues to evolve, more domains will be included in the system.`,
    roles: [
      { title: `Backend developer`, text: `Amund has developed a system for generating synthetic test data for the livestock registry at the Norwegian Food Safety Authority. The livestock registry is one of the largest domains at the Norwegian Food Safety Authority and affects many of the central objects in their database. The role as a developer involved designing the tasks and solutions from a technical standpoint, as well as participating in all decisions/clarifications regarding how the solution should look. The work was carried out together with another developer, which opened up the possibility to be extremely agile and utilize longer sessions of pair programming.

The technology is based on the ORM library SQLAlchemy in Python 3.8 and utilizes a factory design in an IoC container where specifications for generation can easily be set by the user. The generated data is run through multiple validators that discard data not valid for persistence. The system is also designed with functionality to spin up a lightweight Oracle docker image that copies and installs necessary drivers, scripts, and flyway scripts. The docker image that was created was facilitated and prepared for deployment to Kubernetes through Jenkins. The system includes an adapter design for generating and converting test data for use by third-party providers who may be interested in generated test data. Source code and version control were managed through Git and Bitbucket.` },
    ],
  },
});
