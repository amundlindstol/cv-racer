---
title: Nettløsninger
customer: Mattilsynet
from: 2022-10
to: 2025-01
# major = on the ring road, minor = hidden further out in the woods
size: major
# featured = one of the biggest projects, starred in the project list
featured: true
tech: SvelteKit, Java, Enonic XP, GCP
# Full list for the CV; tech above is the short list for the site (at most 4)
cvTech: Java, Terraform, Cloud, GCP, Enonic CMS, GraphQL, Svelte, SvelteKit, TypeScript, Vite, Babel, Webpack, Cypress, Playwright, Jest, GitHub Actions, HTML, XML, Storybook, Universell utforming (UU), WCAG, Apollo, Microsoft Entra ID (Azure Active Directory), SonarQube Cloud, Nginx, XState, Ajv schema validator, Graph API, Docker, JavaScript ES5, ES6, ESLint, Prettier, CSS, SASS, GitHub pages, JavaScript, Headless CMS, GraphQL-Codegen, Vitest, Unleash, Percy, tsup, Rollup, Shell script, Gradle, Open Source, Automatisering, HTML5, React, Lighthouse, act, Dependabot, OpenLayers, Sentry, Postman, Miro, Cloud Run, Matomo, Elasticsearch, OpenAPI Specification (Swagger), Dokumentasjon, Grafana k6, Maskinporten, Figma, GitHub Copilot, Node.js, React Flow, dagre, Mock Service Worker (MSW), axe-core, Apache POI, jsoup, graphql-java, Enonic Guillotine, Enonic Explorer, Nimbus JOSE + JWT, Google Cloud Storage, Cloud SQL, Cloud Armor, Artifact Registry, Codecov, JaCoCo, JUnit, Mockito, Stylelint, esbuild, Thymeleaf, Ramda, GitHub Packages, npm, FTPS, Slack API
cover: covers/nettlosninger.png
coverAlt:
---

## Kunde

Mattilsynet er et statlig, landsdekkende forvaltningsorgan som er med på å sikre forbrukerne trygg mat og trygt drikkevann. De skal fremme folke-, plante- , fiske- og dyrehelse, miljøvennlig produksjon og etisk forsvarlig hold av fisk og dyr. Mattilsynet har også oppgaver tilknyttet kosmetikk og legemiddel og fører tilsyn med dyrehelsepersonell.

Mattilsynet sine roller er å utarbeide framlegg til, forvalte og rettlede om regelverk, føre et risikobasert tilsyn, formidle informasjon og kunnskap og ha beredskap. Mattilsynet skal gi faglige råd til Landbruks- og matdepartementet, Fiskeri- og kystdepartementet og Helse- og omsorgsdepartementet.

## Prosjekt

Prosjektet leverer nye digitale løsninger for ansatte, næringer og forbrukere. Samtlige av Mattilsynets nettløsninger er bygget på og forvaltet gjennom strategier og konsepter som er utdatert. Det var på tide å revidere disse ut fra Mattilsynets strategi 2020-2025 og andre føringer som har endret seg eller kommer til å endre seg i tiden fremover. Mattilsynet har også behov for en mer koordinert og effektiv forvaltning av innholdet på nettløsningene enn det de hadde før.

Nettsider
De nye nettløsningene for Mattilsynet inkluderer ny mattilsynet.no. De fleste delene av løsningen er utviklet i Java og TypeScript. Løsningen er bygget rundt en headless Enonic XP-installasjon som lagrer og serverer innhold gjennom GraphQL-APIer. Disse APIene kan konsumeres forskjellige tjenester hos Mattilsynet, eller fra tredjeparter som Veterinærinstituttet.

Nye mattilsynet.no er bygget i SvelteKit med Vite. SvelteKit ble valgt for å fordi vi ønsker å servere så lite JavaScript som mulig til frontend, og ha en ytelse i verdensklasse. Nettstedet er bygget med "progressiv forbedring", som gjør at det fortsatt fungerer selv om JavaScript ikke lastes inn i nettleseren. Xstate ble brukt for å modellere komponent-state som Finite-state machines. Vi kan dermed definere alle lovlige states for en komponent på forhånd. Det brukes events til å trigge en overgang til en ny state. Det lar oss også visualisere kompleks logikk på en enkel måte.

Skjemabygger
Teamet har laget en skjemabygger med mer avansert funksjonalitet enn skjemabyggeren som allerede er tilgjengelig i CMSet. Blant annet er det viktig for UX å ha et skjema som går over flere sider. Output av skjemabyggeren er et "json-schema", som kan brukes til å validere at json har en lovlig form. Vi kan bruke dette json-schemaet både frontend og backend for å validere input.

## Rolle: Fullstack-utvikler

Veiviser
Amund har produsert en opensource veiviser applikasjon for CMSet. Han utviklet applikasjonen ved å anvende grafteori og hadde hele tiden fokus på ytelse. Ved å tilgjengeliggjøre graf-traverserings algoritmen til klient-siden, endte hvert klikk opp med å bruke noen få millisekunder. Han opprettet også en nodebasert grafisk oversikt over veivisere med mulighet for å teste veiviseren og få beskjed om mangler i oppsettet. Den grafiske oversikten er bygget med React Flow og dagre for automatisk layout, og appen er publisert på Enonic Market slik at andre kan ta den i bruk.

Integrasjoner
Amund har integrert CMSet med høringssystemet fra Utdanningsdirektoratet. Han har også integrert CMSet med MAKE for automatisk utsendelse av nyhetsbrev basert på innhold, nyheter og aktive regelverksprosesser. Han har samarbeidet tett med MAKE for å få på plass en RSS-strøm som brukes for å sende skedulerte og personifiserte nyhetsbrev.

Amund har integrert CMSet med kritiske csv filer som genereres nattlig av legacy systemet på Mattilsynet. Integrasjonen ble gjort ved å skrive isolert Java-kode som henter ned filene og transformerer de til Json format for å enkelt kunne bytte ut løsningen i fremtiden. Skedulering med retry-logikk og varsling ble benyttet for å øke hastighet og redusere risiko.

Blåskjellvarsel
Amund har laget en ny løsning for blåskjellvarsel. Løsningen skulle erstatte en mobil-app med kart, og oversikten på gammel nettside. Datagrunnlaget besto av excel ark på ulike format som blir mottatt jevnlig på e-post. Dataen måtte så plottes manuelt inn i 3 forskjellige systemer. Siden vi hadde kort deadline ble det laget en dynamisk excel mal som kunne lastes opp i CMSet. Løsningen består også av en mobil-vennlig OpenLayers kart-modul. Excel-filene leses og valideres i CMSet med Apache POI.

Søk
Amund har utviklet søkefunksjonaliteten på Mattilsynet ved å crawle nettsidene og filene som er offentlig tilgjengelige. Løsningen har også en trigger-funksjon som gjør at enkeltsider og relaterte sider vil crawles på nytt dersom det publiseres en ny versjon av siden.

Designsystem
Amund har utviklet nye komponenter og vedlikeholt mattilsynets designsystem. Han har også implementert det meste av forsiden på mattilsynet.no. Designsystemet er utviklet med strenge krav for god UU. Komponentene følger WCAG-kravene og blir jevnlig testet med blant annet skjermleser og tastaturnavigasjon.

Ytelse
Amund har hatt hovedansvaret for å øke ytelsen på nettsiden. Det ble løst gjennom flere iterasjoner. Han refaktorerte én enkelt GraphQL spørring til mindre fragmenter og analyserte ytelsen til de forskjellige fragmentene. Han gjorde dermed viktige endringer i spørringene og backenden for å øke ytelsen. Han flyttet også caching fra kode til nettverkslaget med nginx, og gjorde det mulig å endre cache headers for enkeltinnhold på nettsiden fra grensesnittet i CMSet.

Skjema
Amund har bidratt til å utvikle en avansert skjemabygger som gjør det mulig for alle med tilgang til å opprette skjemaer i CMSet. Applikasjonen har også mulighet for flere valideringer for alle mulige input-felter ved bruk av Ajv schema validator. Skjemabyggeren har også mulighet for bildeopplasting og adresseoppslag med validering, og fungerer uten JavaScript på klientside. Skjemaet kan sendes inn til hvilket som helst API, eller sendes på e-post dersom mottaker mangler infrastruktur.

Vedlikehold
Amund har gjennomført flere store refaktoreringer og oppdateringer for å sørge for en lengre levetid for prosjektet. Han har blant annet samlet alt relatert til GraphQL i en egen adapter-pakke for å holde logikk separert og potensielt kunne publisere pakka slik at hvem som helst kan hente informasjon fra mattilsynet.no uten å skrive en linje GraphQL. En versjon av denne adapter-løsningen ble også opprettet for Next av CMS leverandøren. Han samlet også flere prosjekter inn i et monorepo uten å miste Git-historikk, og opprettet automatiske jobber som gjør deler av monorepoet opensource.

Testing
Amund bygde opp testoppsettet for frontenden: enhetstester med Vitest og Testing Library, mocking av API-er med Mock Service Worker (MSW), ende-til-ende-tester i Playwright med automatiske UU-sjekker via axe-core, og visuelle regresjonstester med Percy. Testdekningen rapporteres til Codecov.

Bidrag til åpen kildekode
Amund har bidratt til flere av Enonics åpne apper som Mattilsynet bruker. Han rettet feil i søkemotoren Explorer, la til konfigurasjon for URL-mønstre i GraphQL-API-et Guillotine, og la til nye valg i RSS- og sitemap-appene.

KI-verktøy
Amund brukte GitHub Copilot med kundens lisens og i tråd med kundens retningslinjer. Han brukte det til utkast og til å generere testcaser, i små og spissede endringer, og gjennomgikk og endret all kode selv. Sensitive filer, som .env, ble ekskludert, slik at hemmeligheter aldri ble sendt til verktøyet.

## Rolle: DevSecOps

Infrastruktur og CI/CD
Amund har hatt ansvar for alt av CI/CD og infrastruktur i teamet. Kort tid etter oppstart sørget han for at teamet var det første som flyttet eksisterende infrastruktur fra on-prem til GCP. Dette ble gjennomført ved bruk av terraform, docker og Github Actions. Amund har satt opp flere servere for å løse problemer for teamet. Han har blant annet satt opp en NGINX reverse proxy, Unleash feature toggle, og en FTPS server for å raskt kunne løse en kritisk mangel med integrasjon til legacy systemet.

Amund har skrevet kompliserte jobber for å automatisk kunne rulle ut kode i de forskjellige miljøene og skyplattformene. Han har implementert automatisk tilbakerulling dersom enkelte e2e tester feiler. Det er også automatisk versjonering og statusoppdateringer som er koblet til Slack. Designsystemet deployes som isolerte CSS, Svelte eller React pakker til NpmJs og github sitt pakkeregister. Når designsystemet får nye versjoner vil det også automatisk opprettes en pullrequest for pakkeoppdatering i prosjekter som bruker designsystemet.

Amund har opprettet en NGINX reverse proxy for å kunne gjennomføre en gradvis overgang fra gammel til ny nettside. Ved å flytte nettverkstrafikken til en proxy ble det enkelt å delvis route gammelt innhold til nytt. Proxyen ble også brukt til caching og route enkelte stier direkte til CMSet.

Sikkerhet
Amund har gjennomført flere ROS analyser på interne og eksterne systemer. Han har funnet flere muligheter for forbedringer og implementert disse. Han har blant annet implementert SSO for CMSet og synkronisert grupper og rettigheter med Microsoft Graph API. Ved å gjøre dette åpnet han opp tillate lesetilgang for de fleste og granulerte skriverettigheter for enkelte team. Han implementerte også Content Security Policy for frontenden og sikkerhets-headere, som senere stoppet et potensielt XSS angrep han fant. Han sørger også for å følge med på kritiske CVEer som inntreffer prosjektet og mitigere disse. Infrastrukturen i GCP er beskyttet med Cloud Armor (WAF) foran lastbalansererne.

Amund har gjennomført stresstesting for alle innganger til systemer. Etter grundig testing fikk han justert skalering og minne til å bli optimalt for oppnå høy ytelse med lav kost. Han har også sørget for monitorering av applikasjonene ved å samle logger fra ulike systemer i en "sink", og har flere varslinger til Slack om potensielle DDOS angrep og kritiske feil i koden.
