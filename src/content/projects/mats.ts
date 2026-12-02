import { project } from '../types';

export default project({
  slug: 'mats',
  from: '2020-04',
  to: '2021-10',
  // 'major' = on the ring road, 'minor' = hidden further out in the woods.
  size: 'major',
  tech: ['Java EE', 'Oracle', 'Hibernate', 'WildFly', 'SOAP', 'REST', 'Jenkins', 'Groovy', 'Keycloak', 'Docker'],
  cover: undefined,
  coverAlt: ``,
  no: {
    title: `Tilsynssystemet MATS`,
    customer: `Mattilsynet`,
    customerText: `Mattilsynet er et statlig, landsdekkende forvaltingsorgan som er med på å sikre forbrukerene trygg mat og trygt drikkevann. De skal fremme folke-, plante- , fiske- og dyrehelse, miljøvennlig produksjon og etisk forsvarlig hold av fisk og dyr. Mattilsynet har også oppgaver tilknyttet kosmetikk og legemiddel og fører tilsyn med dyrehelsepersonell.

Mattilsynet sine roller er å utarbeide framlegg til, forvalte og rettlede om regelverk, føre et risikobasert tilsyn, formidle informasjon og kunnskap og ha beredskap. Mattilsynet skal gi faglege råd til Landbruks- og matdepartementet, Fiskeri- og kystdepartementet og Helse- og omsorgsdepartementet.`,
    projectText: `MATS er Mattilsynets tilsynssystem, og benyttes daglig av ansatte i Mattilsynet. MATS er virksomhetskritisk og understøtter Mattilsynets mandat og oppgaver knyttet til tilsyn og ivaretakelse av blant annet matsikkerhet og dyrevelferd. Kontroll i forbindelse med eksport og import av dyr og innsatsvarer som for eksempel fisk og fiskevarer utgjør en betydelig verdiskapning.

I MATS ligger det betydelig funksjonalitet for å ivareta Mattilsynets oppgaver, og løsningen innehar et stort antall integrasjonspunkter og samhandling mot flere offentlige virksomheter og øvrige kommersielle aktører. Tilsynssystemet MATS inkluderer egen skjematjeneste som er primærkanal for henvendelser til Mattilsynet, kartapplikasjon samt rapporteringsløsning. Løsningen er svært sentral i Mattilsynets virksomhet, og understøtter blant annet oppgaver innen inspeksjoner, revisjoner, prøvetaking, søknadsbehandling og godkjenning, rapportering, klagesaksbehandling, dokumentbehandling og gjenfinning av data.

MATS er utviklet som en tre-delt arkitektur på Java plattformen, med Oracle som databaseplattform. Skjematjenesten er utviklet i Java Spring, og integrasjonene består hovedsakelig av SOAP-baserte web servicer og REST-tjenester.`,
    roles: [
      { title: `Backend-utvikler`, text: `Som Javautvikler jobbet Amund med flere sentrale deler av MATS. Han tok et tidlig ansvar for ikke-funksjonelle oppgaver for å tilegne seg bred kunnskap om domenet, teknologiene og løsningene som er benyttet i det massive systemet. Amund utførte oppgaver som krevde kreativ fremgangsmåte og rask tilegning av nye kunnskaper.` },
      { title: `Security Champion`, text: `I Mattilsynet har Amund fungert som "Security Champion", som innebærer et kontinuerlig fokus på sikkerhet gjennom hele utviklingsløpet. Ansvaret innebar sikkerhet i kode og arkitektur, sikkerhet på on-prem servere og autentisering for gamle og nye løsninger. Som Security Champion har Amund også hatt det overordnede ansvaret om å skape, og holde teamet interessert i å tenke sikkerhet. Samtidig som Amund spredte kunnskap og engasjement ble tiden blant annet brukt til gjennomgang av kodeanalyser, versjonering av bibliotek, følge med på, og mitigere nye CVEer.` },
      { title: `DevOps - Automatisering av prosesser`, text: `Amund har hatt en stor rolle innen automatisering. Han har jobbet iherdig for å automatisere vekk manuelle prosesser slik at utviklerene kan bruke mindre tid på unødvendige tastetrykk og "context switching".

Verktøyene han ble godt kjent med var Jenkins, groovy, Kotlin, bash script, AWX, Atlassian API. Amund automatiserte mange småjobber og endte opp med å lage en Jenkins jobb som kuttet ned leveransetiden fra en dag til en halvtime.` },
      { title: `Releasemanager`, text: `Som releasemanager hadde Amund ansvaret for å levere nye versjoner av MATS. Rollen gikk ut på å ha oversikt over når og hva som skulle leveres, for å så opprette en ny versjon og levere denne sammen med et leveransenotat med eventuelle endringer i konfigurasjon eller DB. Siden Amund også jobbet mye på med automatisering av prosesser var denne rollen sentral i forhold til å kunne identifisere hvilke alle manuelle steg som kunne la seg automatiseres vekk.` },
    ],
  },
  en: {
    title: `The supervision system MATS`,
    customer: `Norwegian Food Safety Authority`,
    customerText: `The Norwegian Food Safety Authority is a governmental, nationwide administrative body that contributes to ensuring consumers safe food and safe drinking water. They promote public health, plant health, fish health, and animal health, environmentally friendly production, and ethically responsible care of fish and animals. The Norwegian Food Safety Authority also has responsibilities related to cosmetics and medicines and supervises veterinary personnel.

The roles of the Norwegian Food Safety Authority are to develop proposals for, manage and guide about regulations, conduct risk-based supervision, communicate information and knowledge, and maintain preparedness. The Norwegian Food Safety Authority shall provide expert advice to the Ministry of Agriculture and Food, the Ministry of Fisheries and Coastal Affairs, and the Ministry of Health and Care Services.`,
    projectText: `MATS is the Norwegian Food Safety Authority's supervision system, and is used daily by employees at the Food Safety Authority. MATS is mission-critical and supports the Food Safety Authority's mandate and tasks related to supervision and the safeguarding of, among other things, food safety and animal welfare. Control in connection with the export and import of animals and inputs such as fish and fish products constitutes significant value creation.

MATS contains significant functionality to support the Norwegian Food Safety Authority's tasks, and the solution has a large number of integration points and interactions with several public enterprises and other commercial actors. The inspection system MATS includes its own form service which is the primary channel for inquiries to the Norwegian Food Safety Authority, a map application, and a reporting solution. The solution is very central to the Norwegian Food Safety Authority's operations, and supports tasks including inspections, audits, sampling, application processing and approval, reporting, complaint case processing, document management, and data retrieval.

MATS is developed as a three-tier architecture on the Java platform, with Oracle as the database platform. The form service is developed in Java Spring, and the integrations mainly consist of SOAP-based web services and REST services.`,
    roles: [
      { title: `Backend developer`, text: `As a Java developer, Amund worked on several key parts of MATS. He took on early responsibility for non-functional tasks to acquire a broad knowledge of the domain, the technologies, and the solutions used in the massive system. Amund performed tasks that required a creative approach and quick acquisition of new knowledge.` },
      { title: `Security Champion`, text: `At the Norwegian Food Safety Authority, Amund has functioned as a "Security Champion", which involves a continuous focus on security throughout the entire development process. The responsibility included security in code and architecture, security on on-prem servers, and authentication for old and new solutions. As a Security Champion, Amund also had the overarching responsibility to create, and keep the team interested in thinking about security. While Amund spread knowledge and engagement, time was also spent on reviewing code analyses, versioning libraries, monitoring, and mitigating new CVEs.` },
      { title: `DevOps - Automation of processes`, text: `Amund has played a significant role in automation. He has worked diligently to automate away manual processes so that developers can spend less time on unnecessary keystrokes and "context switching".

The tools he became well acquainted with were Jenkins, groovy, Kotlin, bash script, AWX, Atlassian API. Amund automated many small tasks and ended up creating a Jenkins job that cut down the delivery time from one day to half an hour.` },
      { title: `Release Manager`, text: `As a release manager, Amund was responsible for delivering new versions of MATS. The role involved keeping track of when and what was to be delivered, then creating a new version and delivering it along with a delivery note detailing any changes in configuration or DB. Since Amund also worked extensively with process automation, this role was central in identifying all the manual steps that could be automated away.` },
    ],
  },
});
