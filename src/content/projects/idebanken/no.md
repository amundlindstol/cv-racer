---
title: Idébanken
customer: NAV
from: 2025-05
to: 2026-04
# major = on the ring road, minor = hidden further out in the woods
size: major
# featured = one of the biggest projects, starred in the project list
featured: true
tech: Kotlin, Next.js, Enonic XP, GCP / NAIS
# Full list for the CV; tech above is the short list for the site (at most 4)
cvTech: Enonic CMS, Java, Kotlin, Spring Boot, OpenSearch, TypeScript, Next.js, GCP, NAIS, GitHub Actions, Microsoft Entra ID (Azure Active Directory), Aksel, Umami, Metabase, Schema.org, JSON-LD, Qbrick, Vertex AI, Siteimprove, Skyra, DNS, Cloudflare, MAKE nyhetsbrev, GitHub Copilot, Vitest, Playwright, Kubernetes, React, Tailwind CSS, GraphQL, GraphQL-Codegen, Enonic Guillotine, Framer Motion, axe-core, React Testing Library, Stylelint, Spring Data OpenSearch, Prometheus, Micrometer, jsoup, tsup, esbuild, Docker, Content Security Policy (CSP)
---

## Kunde

Idébanken er en tjeneste fra NAV som tilbyr verktøy, kunnskap og inspirasjon for å skape et bedre arbeidsmiljø og redusere sykefravær i norske virksomheter.

## Prosjekt

Prosjektet gikk ut på å modernisere og oppgradere nettsidene til Idébanken hos NAV for å etablere en ny, skalerbar og fremtidsrettet plattform. Målet var å forbedre både strukturen og brukeropplevelsen for sluttbrukerne, og innholdsforvaltningen for redaktørene. Løsningen bygger på en moderne arkitektur der frontend og backend er dekoblet for å sikre høy ytelse, god søkemotoroptimalisering (SEO) og streng overholdelse av krav til universell utforming (UU).

## Rolle: Fullstack-utvikler

Amund har hatt en sentral rolle i å utvikle den nye arkitekturen for Idébanken. Han har jobbet i skjæringspunktet mellom den Java-baserte CMS-plattformen Enonic XP og moderne frontend-rammeverk. Han implementerte en headless innholdsmodell som serverer innhold via API-er til en Next.js-applikasjon satt opp med både Static Site Generation (SSG) og Single Page Application (SPA)-funksjonalitet for optimal ytelse. Frontenden henter innhold fra Enonic gjennom GraphQL (Guillotine) med typer generert av GraphQL Codegen, og er bygget med NAVs designsystem Aksel og Tailwind CSS. Amund utviklet spesialiserte tjenester som "Lynkurs", en interaktiv modul som lar redaktører bygge pedagogiske kurs direkte i CMSet, samt en skreddersydd integrasjon mot Qbrick for "reel-type" videoinnhold. Han har også implementert strukturert data (Schema.org) for optimal SEO og utviklet en egen løsning for cookie-samtykke som ivaretar personvern uten å gå på bekostning av brukeropplevelsen. Han implementerte også nyhetsbrev-påmelding til MAKE og mulighet for redaktører å gjennomføre undersøkelser på nettsiden med Skyra.

For å løse komplekse søkebehov utviklet Amund en robust backend-tjeneste i Kotlin og Spring Boot. Denne tjenesten fungerer som et bindeledd mellom innholdsplattformen og OpenSearch, og sikrer lynraske og relevante søkeresultater. Tjenesten kjører på NAIS med en egen OpenSearch-instans og eksponerer metrikker til Prometheus. Han utforsket også bruken av Vertex AI for å berike søkeopplevelsen med maskinlæring. Videre har han etablert dashbord i Metabase (matet av Umami-data) for å gi redaktørene dyp innsikt i brukeradferd.

Amund har hatt ansvar for deployering og drift på NAVs skyplattform, NAIS (GCP). Dette innebar oppsett av komplekse GitHub Actions-pipelines for kontinuerlige leveranser og provisjonering av ressurser. Sikkerhet har vært en rød tråd gjennom prosjektet; han implementerte SSO-løsning med Microsoft Entra ID, konfigurerte strenge Content Security Policy (CSP) headers og gjennomførte herding av infrastrukturen. Ved migrering til ny plattform håndterte han DNS-ompeking, avanserte rewrites og sørget for at løsningen var dimensjonert for høy trafikk og skalerbarhet. Han bidro også betydelig til tilgjengelighetserklæringen og sikret at alle tekniske løsninger overholdt strenge krav til universell utforming (UU) gjennom verktøy som Siteimprove.

## Rolle: Tech Lead

Som Tech Lead tok Amund det overordnede ansvaret for de strategiske teknologivalgene og den tekniske retningen i prosjektet. For å sikre langsiktig forvaltningsverdi for kunden, anbefalte og valgte han Next.js og Kotlin. Dette var strategiske valg som harmonerte perfekt med NAVs øvrige teknologilandskap, med den enorme verdien at andre team i NAV enkelt kan bistå med vedlikehold, kodeinnsikt og videreutvikling uten høy læringsterskel.

Amund fungerte som en sentral rådgiver i formingen av produktet og utfordret kunden proaktivt for å sikre de beste løsningene. Da kunden var usikker på omfanget av å utvikle en egen slide-show-modul og vurderte å beholde en tredjepartsløsning, utviklet Amund en fullverdig Proof of Concept (PoC) på kun én dag. Dette ga kunden tryggheten til å gå for en skreddersydd, egenutviklet løsning, noe som ga full kontroll over brukeropplevelsen. På samme måte frarådet han bruken av et fordyrende tredjepartsverktøy for cookie-samtykke. Han synliggjorde at Content Security Policy uansett ville forhindre kodefrie endringer, og fikk gjennomslag for å bygge en intern løsning. Dette sparte kunden for unødvendige lisenskostnader uten tap av funksjonalitet.

Siden teamet ikke tidligere hadde erfaring med å jobbe dedikert som et produktteam, tok Amund ansvar for å forme arbeidsmetodikken. Han etablerte en smidig struktur med faste ukentlige teammøter, tett daglig synk mellom tech, design og produkteier, samt månedlige retrospektiver. Ved å kontinuerlig evaluere og tilpasse møtestrukturen etter hvor prosjektet befant seg i utviklingsløpet, bidro han til å bygge en moden produktkultur. Verdien av dette var en forutsigbar og transparent fremdrift hvor kunden følte seg trygg, og hvor teamet raskt kunne omstille seg ved endrede behov.

En kritisk del av rollen var å belyse verdien av tekniske forbedringer overfor ledelsen. Amund argumenterte vellykket for å prioritere utbedring av CI/CD-pipelines, noe som demokratiserte deploy-prosessen. Dette fjernet ham som en flaskehals, og gjorde at alle utviklere i teamet trygt og selvstendig kunne rulle ut endringer til produksjon. Videre tok han initiativ til å rydde opp i teknisk gjeld, blant annet ved å sanere et redundant eksternt valideringsbibliotek. Sammen med et sterkt fokus på økt testdekning og streng etterlevelse av kravene til universell utforming (UU), resulterte dette i en svært robust plattform. Den konkrete verdien for kunden var en stabil løsning med færre feil i produksjon, en trygg etterlevelse av lovkrav, samt en ryddig kodebase med svært lav terskel for å ta inn nye utviklere.
