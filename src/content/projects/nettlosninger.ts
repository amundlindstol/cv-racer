import { project } from '../types';

export default project({
  slug: 'nettlosninger',
  from: '2022-10',
  to: '2025-01',
  // 'major' = on the ring road, 'minor' = hidden further out in the woods.
  size: 'major',
  tech: ['Java', 'TypeScript', 'SvelteKit', 'Enonic XP', 'GraphQL', 'GCP', 'Terraform', 'Docker', 'Nginx', 'GitHub Actions', 'Playwright', 'WCAG', 'XState', 'Entra ID'],
  cover: 'covers/nettlosninger.png',
  coverAlt: ``,
  no: {
    title: `Nettløsninger`,
    customer: `Mattilsynet`,
    customerText: `Mattilsynet er et statlig, landsdekkende forvaltingsorgan som er med på å sikre forbrukerene trygg mat og trygt drikkevann. De skal fremme folke-, plante- , fiske- og dyrehelse, miljøvennlig produksjon og etisk forsvarlig hold av fisk og dyr. Mattilsynet har også oppgaver tilknyttet kosmetikk og legemiddel og fører tilsyn med dyrehelsepersonell.

Mattilsynet sine roller er å utarbeide framlegg til, forvalte og rettlede om regelverk, føre et risikobasert tilsyn, formidle informasjon og kunnskap og ha beredskap. Mattilsynet skal gi faglege råd til Landbruks- og matdepartementet, Fiskeri- og kystdepartementet og Helse- og omsorgsdepartementet.`,
    projectText: `Prosjektet leverer nye digitale løsninger for ansatte, næringer og forbrukere. Samtlige av Mattilsynets nettløsninger er bygget på og forvaltet gjennom strategier og konsepter som er utdatert. Det var på tide å revidere disse ut fra Mattilsynets strategi 2020-2025 og andre føringer som har endret seg eller kommer til å endre seg i tiden fremover. Mattilsynet har også behov for en mer koordinert og effektiv forvaltning av innholdet på nettløsningene enn det de hadde før.

Nettsider
De nye nettløsningene for Mattilsynet inkluderer ny mattilsynet.no. De fleste delene av løsningen er utviklet i Java og TypeScript. Løsningen er bygget rundt en headless Enonic XP-installasjon som lagrer og serverer innhold gjennom GraphQL-APIer. Disse APIene kan konsumeres forskjellige tjenester hos Mattilsynet, eller fra tredjeparter som Veterinærinstituttet.

Nye mattilsynet.no er bygget i SvelteKit med Vite. SvelteKit ble valgt for å fordi vi ønsker å servere så lite JavaScript som mulig til frontend, og ha en ytelse i verdensklasse. Nettstedet er bygget med "progressiv forbedring", som gjør at det fortsatt fungerer selv om JavaScript ikke lastes inn i nettleseren. Xstate ble brukt for å modellere komponent-state som Finite-state machines. Vi kan dermed definere alle lovlige states for en komponent på forhånd. Det brukes events til å trigge en overgang til en ny state. Det lar oss også visualisere kompleks logikk på en enkel måte.

Skjemabygger
Teamet har laget en skjemabygger med mer avansert funksjonalitet enn skjemabyggeren som allerede er tilgjengelig i CMSet. Blant annet er det viktig for UX å ha et skjema som går over flere sider. Output av skjemabyggeren er et "json-schema", som kan brukes til å validere at json har en lovlig form. Vi kan bruke dette json-schemaet både frontend og backend for å validere input.`,
    roles: [
      { title: `Fullstack-utvikler`, text: `Veiviser
Amund har produsert en opensource veiviser applikasjon for CMSet. Han utviklet applikasjonen ved å anvende grafteori og hadde hele tiden fokus på ytelse. Ved å tilgjengeliggjøre graf-traverserings algoritmen til klient-siden, endte hvert klikk opp med å bruke noen få millisekunder. Han opprettet også en nodebasert grafisk oversikt over veivisere med mulighet for å teste veiviseren og få beskjed om mangler i oppsettet.

Integrasjoner
Amund har integrert CMSet med høringssystemet fra Utdanningsdirektoratet. Han har også integrert CMSet med MAKE for automatisk utsendelse av nyhetsbrev basert på innhold, nyheter og aktive regelverksprosesser. Han har samarbeidet tett med MAKE for å få på plass en RSS-strøm som brukes for å sende skedulerte og personifiserte nyhetsbrev.

Amund har integrert CMSet med kritiske csv filer som genereres nattlig av legacy systemet på Mattilsynet. Integrasjonen ble gjort ved å skrive isolert Java-kode som henter ned filene og transformerer de til Json format for å enkelt kunne bytte ut løsningen i fremtiden. Skedulering med retry-logikk og varsling ble benyttet for å øke hastighet og redusere risiko.

Blåskjellvarsel
Amund har laget en ny løsning for blåskjellvarsel. Løsningen skulle erstatte en mobil-app med kart, og oversikten på gammel nettside. Datagrunnlaget besto av excel ark på ulike format som blir mottatt jevnlig på e-post. Dataen måtte så plottes manuelt inn i 3 forskjellige systemer. Siden vi hadde kort deadline ble det laget en dynamisk excel mal som kunne lastes opp i CMSet. Løsningen består også av en mobil-vennlig OpenLayers kart-modul.

Søk
Amund har utviklet søkefunksjonaliteten på Mattilsynet ved å crawle nettsidene og filene som er offentlig tilgjengelige. Løsningen har også en trigger-funksjon som gjør at enkeltsider og relaterte sider vil crawles på nytt dersom det publiseres en ny versjon av siden.

Designsystem
Amund har utviklet nye komponenter og vedlikeholt mattilsynets designsystem. Han har også implementert det meste av forsiden på mattilsynet.no. Designsystemet er utviklet med strenge krav for god UU. Komponentene følger WCAG-kravene og blir jevnlig testet med blant annet skjermleser og tastaturnavigasjon.

Ytelse
Amund har hadde hovedansvaret for å øke ytelsen på nettsiden. Det ble løst gjennom flere iterasjoner. Han refaktorerte én enkelt GraphQL spørring til mindre fragmenter og analyserte ytelsen til de forskjellige fragmentene. Han gjorde dermed viktige endringer i spørringene og backenden for å øke ytelsen. Han flyttet også caching fra kode til nettverkslaget med nginx, og gjorde det mulig å endre cache headers for enkeltinnhold på nettsiden fra grensesnittet i CMSet.

Skjema
Amund har bidratt til å utvikle en avansert skjemabygger som gjør det mulig for alle med tilgang til å opprette skjemaer i CMSet. Applikasjonen har også mulighet for flere valideringer for alle mulige inputfelter ved bruk av Ajv schema validator. Skjemabyggeren har også mulighet for bildeopplasting og addresseoppslag med validering, og fungerer uten Javascript på klientside. Skjemaet kan sendes inn til hvilket som helst API, eller sendes på e-post dersom mottaker mangler infrastruktur.

Vedlikehold
Amund har gjennomført flere store refaktoreringer og oppdateringer for å sørge for en lengre levetid for prosjektet. Han har blant annet samlet alt relatert til GraphQL i en egen adapter-pakke for å holde logikk separert og potensielt kunne publisere pakka slik at hvem som helst kan hente informasjon fra mattilsynet.no uten å skrive en linje GraphQL. En versjon av denne adapter-løsningen ble også opprettet for Next av CMS leverandøren. Han samlet også flere prosjekter inn i et monorepo uten å miste Git-historikk, og opprettet automatiske jobber som gjør deler av monorepoet opensource.

KI-verktøy
Amund brukte GitHub Copilot med kundens lisens og i tråd med kundens retningslinjer. Han brukte det til utkast og til å generere testcaser, i små og spissede endringer, og gjennomgikk og endret all kode selv. Sensitive filer, som .env, ble ekskludert, slik at hemmeligheter aldri ble sendt til verktøyet.` },
      { title: `DevSecOps`, text: `Infrastruktur og CI/CD
Amund har hatt ansvar for alt av CI/CD og infrastruktur i teamet. Kort tid etter oppstart sørget han for at teamet var det første som flyttet eksisterende infrastruktur fra on-prem til GCP. Dette ble gjennomført ved bruk av terraform, docker og Github Actions. Amund har satt opp flere servere for å løse problemer for teamet. Han har blant annet satt opp en NGINX reverse proxy, Unleash feature toggle, og en FTPS server for å raskt kunne løse en kritisk mangel med integrasjon til legacy systemet.

Amund har skrevet kompliserte jobber for å automatisk kunne rulle ut kode i de forskjellige miljøene og skyplattformene. Han har implementert automatisk tilbakerulling dersom enkelte e2e tester feiler. Det er også automatisk versjonering og statusoppdateringer som er koblet til Slack. Designsystemet deployes som isolerte CSS, Svelte eller React pakker til NpmJs og github sitt pakkeregister. Når designsystemet får nye versjoner vil det også automatisk opprettes en pullrequest for pakkeoppdatering i prosjekter som bruker designsystemet.

Amund har opprettet en NGINX reverse proxy for å kunne gjennomføre en gradvis overgang fra gammel til ny nettside. Ved å flytte nettverkstrafikken til en proxy ble det enkelt å delvis route gammelt innhold til nytt. Proxyen ble også brukt til caching og route enkelte stier direkte til CMSet.

Sikkerhet
Amund har gjennomført flere ROS analyser på interne og eksterne systemer. Han har funnet flere muligheter for forbedringer og implementert disse. Han har blant annet implementert SSO for CMSet og synkronisert grupper og rettigheter med Microsoft Graph API. Ved å gjøre dette åpnet han opp tillate lesetilgang for de fleste og granulerte skriverettigheter for enkelte team. Han implementerte også Content Security Policy for frontenden og sikkerhets-headere, som senere stoppet et potensielt XSS angrep han fant. Han sørger også for å følge med på kritiske CVEer som inntreffer prosjektet og mitigere disse.

Amund har gjennomført stresstesting for alle innganger til systemer. Etter grundig testing fikk han justert skalering og minne til å bli optimalt for oppnå høy ytelse med lav kost. Han har også sørget for monitorering av applikasjonene ved å samle logger fra ulike systemer i en "sink", og har flere varslinger til Slack om potensielle DDOS angrep og kritiske feil i koden.` },
    ],
  },
  en: {
    title: `Web solutions`,
    customer: `Norwegian Food Safety Authority`,
    customerText: `The Norwegian Food Safety Authority is a governmental, nationwide regulatory body that contributes to ensuring consumers safe food and safe drinking water. They promote public health, plant health, fish health, and animal health, environmentally friendly production, and ethically responsible care of fish and animals. The Norwegian Food Safety Authority also has responsibilities related to cosmetics and medicines and oversees veterinary personnel.

The roles of the Norwegian Food Safety Authority are to develop proposals for, manage and guide about regulations, conduct risk-based supervision, communicate information and knowledge, and maintain preparedness. The Norwegian Food Safety Authority shall provide expert advice to the Ministry of Agriculture and Food, the Ministry of Fisheries and Coastal Affairs, and the Ministry of Health and Care Services.`,
    projectText: `The project delivers new digital solutions for employees, industries, and consumers. All of the Norwegian Food Safety Authority's online solutions are built on and managed through strategies and concepts that are outdated. It was time to revise these based on the Norwegian Food Safety Authority's strategy for 2020-2025 and other directives that have changed or will change in the future. The Norwegian Food Safety Authority also needs a more coordinated and efficient management of the content on the online solutions than what they had before.

Websites
The new web solutions for the Norwegian Food Safety Authority include the new mattilsynet.no. Most parts of the solution are developed in Java and TypeScript. The solution is built around a headless Enonic XP installation that stores and serves content through GraphQL APIs. These APIs can be consumed by various services at the Norwegian Food Safety Authority, or by third parties such as the Veterinary Institute.

The new mattilsynet.no is built in SvelteKit with Vite. SvelteKit was chosen because we want to serve as little JavaScript as possible to the frontend, and have world-class performance. The website is built with "progressive enhancement", which means that it still works even if JavaScript is not loaded in the browser. Xstate was used to model component state as Finite-state machines. This allows us to define all legal states for a component in advance. Events are used to trigger a transition to a new state. It also allows us to visualize complex logic in a simple way.

Form Builder
The team has created a form builder with more advanced functionality than the form builder already available in the CMS. Among other things, it is important for UX to have a form that spans multiple pages. The output of the form builder is a "json-schema", which can be used to validate that the json is in a legal format. We can use this json-schema both frontend and backend to validate input.`,
    roles: [
      { title: `Fullstack developer`, text: `Guide
Amund has produced an open-source guide application for the CMS. He developed the application using graph theory and consistently focused on performance. By making the graph traversal algorithm available on the client-side, each click ended up taking just a few milliseconds. He also created a node-based graphical overview of guides with the option to test the guide and receive notifications about any deficiencies in the setup.

Integrations
Amund has integrated the CMS with the hearing system from the Norwegian Directorate for Education and Training. He has also integrated the CMS with MAKE for automatic distribution of newsletters based on content, news, and active regulatory processes. He has worked closely with MAKE to implement an RSS feed that is used to send scheduled and personalized newsletters.

Amund has integrated the CMS with critical csv files that are generated nightly by the legacy system at the Norwegian Food Safety Authority. The integration was done by writing isolated Java code that downloads the files and transforms them into Json format to easily replace the solution in the future. Scheduling with retry logic and notifications was used to increase speed and reduce risk.

Mussel Warning
Amund has created a new solution for mussel warnings. The solution was to replace a mobile app with a map, and the overview on the old website. The data foundation consisted of Excel sheets in various formats that are regularly received via email. The data then had to be manually plotted into 3 different systems. Since we had a tight deadline, a dynamic Excel template was created that could be uploaded to the CMS. The solution also includes a mobile-friendly OpenLayers map module.

Search
Amund has developed the search functionality on the Norwegian Food Safety Authority by crawling the websites and files that are publicly available. The solution also has a trigger function that ensures individual pages and related pages will be re-crawled if a new version of the page is published.

Design System
Amund has developed new components and maintained the Norwegian Food Safety Authority's design system. He has also implemented most of the front page on mattilsynet.no. The design system is developed with strict requirements for good accessibility. The components comply with the WCAG requirements and are regularly tested with, among other things, screen readers and keyboard navigation.

Performance
Amund was primarily responsible for improving the performance of the website. This was achieved through several iterations. He refactored a single GraphQL query into smaller fragments and analyzed the performance of the various fragments. Thus, he made important changes to the queries and the backend to enhance performance. He also moved caching from code to the network layer with nginx, and enabled the modification of cache headers for individual content on the website from the CMS interface.

Form
Amund has contributed to developing an advanced form builder that enables anyone with access to create forms in the CMS. The application also supports multiple validations for all possible input fields using the Ajv schema validator. The form builder also allows for image uploads and address lookups with validation, and works without Javascript on the client side. The form can be submitted to any API, or sent via email if the recipient lacks infrastructure.

Maintenance
Amund has conducted several major refactorings and updates to ensure a longer lifespan for the project. Among other things, he has consolidated everything related to GraphQL into a separate adapter package to keep logic separated and potentially publish the package so that anyone can retrieve information from mattilsynet.no without writing a line of GraphQL. A version of this adapter solution was also created for Next by the CMS provider. He also gathered several projects into a monorepo without losing Git history, and set up automatic jobs that make parts of the monorepo open source.

AI tools
Amund used GitHub Copilot under the customer's licence and in line with the customer's guidelines. He used it for drafts and for generating test cases, in small and focused changes, and reviewed and edited all code himself. Sensitive files such as .env were excluded, so secrets were never sent to the tool.` },
      { title: `DevSecOps`, text: `Infrastructure and CI/CD
Amund has been responsible for all CI/CD and infrastructure in the team. Shortly after starting, he ensured that the team was the first to move existing infrastructure from on-prem to GCP. This was carried out using terraform, docker, and Github Actions. Amund has set up several servers to solve problems for the team. Among other things, he has set up an NGINX reverse proxy, Unleash feature toggle, and an FTPS server to quickly resolve a critical deficiency with integration to the legacy system.

Amund has written complex jobs to automatically roll out code across various environments and cloud platforms. He has implemented automatic rollback if certain e2e tests fail. There is also automatic versioning and status updates that are linked to Slack. The design system is deployed as isolated CSS, Svelte, or React packages to NpmJs and GitHub's package registry. When the design system receives new versions, it will also automatically create a pull request for package updates in projects that use the design system.

Amund has set up an NGINX reverse proxy to facilitate a gradual transition from the old to the new website. By redirecting network traffic to a proxy, it became easy to partially route old content to new. The proxy was also used for caching and to directly route certain paths to the CMS.

Security
Amund has conducted several risk and vulnerability analyses on internal and external systems. He has identified several opportunities for improvement and implemented these. Among other things, he has implemented SSO for the CMS and synchronized groups and permissions with Microsoft Graph API. By doing this, he opened up read access for most and granulated write permissions for certain teams. He also implemented Content Security Policy for the frontend and security headers, which later stopped a potential XSS attack he discovered. He also ensures to keep track of critical CVEs that affect the project and mitigate these.

Amund has conducted stress testing for all system entry points. After thorough testing, he adjusted scaling and memory to become optimal for achieving high performance at low cost. He has also ensured monitoring of the applications by collecting logs from various systems into a "sink", and has set up multiple alerts to Slack about potential DDOS attacks and critical errors in the code.` },
    ],
  },
});
