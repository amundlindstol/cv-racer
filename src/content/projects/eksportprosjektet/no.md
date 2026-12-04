---
title: Eksportprosjektet
customer: Mattilsynet
from: 2021-10
to: 2022-07
# major = on the ring road, minor = hidden further out in the woods
size: major
featured: true
tech: Kotlin, Spring Boot, PostgreSQL, RabbitMQ, React, TypeScript, Kubernetes, Helm, Jenkins, Keycloak, Maskinporten, ID-porten, Grafana, Kibana
# Full list for the CV; tech above is the short list for the site
cvTech: Kotlin, Spring Boot, React, PostgreSQL, Kubernetes, Helm, Swagger, Jest, JUnit, OAuth 2.0, Grafana, Elasticsearch, Kibana, SonarQube, Maskinporten, ID-porten, JSON Web Token (JWT), Postman, REST, REST Assured, Redux, Postscript, Ghostscript, Keycloak, Docker, Jenkins, CI/CD, Integrasjonstest, Gradle, Bitbucket, Kanban, Confluence, Jira, Figma, CSS, JavaScript, TypeScript, ES6, HTML5, Styled-components, Axios, Dokumentasjon, Mockito, RabbitMQ, Altinn
coverAlt: alt
---

## Kunde

Mattilsynet er et statlig, landsdekkende forvaltningsorgan som er med på å sikre forbrukerne trygg mat og trygt drikkevann. De skal fremme folke-, plante- , fiske- og dyrehelse, miljøvennlig produksjon og etisk forsvarlig hold av fisk og dyr. Mattilsynet har også oppgaver tilknyttet kosmetikk og legemiddel og fører tilsyn med dyrehelsepersonell.

Mattilsynet sine roller er å utarbeide framlegg til, forvalte og rettlede om regelverk, føre et risikobasert tilsyn, formidle informasjon og kunnskap og ha beredskap. Mattilsynet skal gi faglige råd til Landbruks- og matdepartementet, Fiskeri- og kystdepartementet og Helse- og omsorgsdepartementet.

## Prosjekt

Eksportprosjektet er starten på et system for å forbedre innrapportering av eksport til Mattilsynet. I arbeidet flyttes funksjonalitet ut fra Mattilsynets tilsynssystem (MATS) og ut i separate applikasjoner. Applikasjonene innebærer fjerning av manuelle prosesser for forhåndsgodkjenninger og automatisering og forenkling av utstedelser av helsesertifikater for eksport. Applikasjonene ivaretar både Mattilsynets oppdrag og næringens krav til innrapportering av eksportpartier. Produktene som lages er selvstendig applikasjoner med fullstendig integrasjon med omkringliggende systemer, inkludert Mattilsynets egne slik som MATS. Den største delen av prosjektet utvikler et Minimum Viable Product (MVP) for å motta informasjon om eksportpartier dels maskinelt og dels gjennom et nytt brukergrensesnitt både for eksterne interessenter og interne ressurser hos Mattilsynet.

Den tekniske løsningen er tjenesteorientert, bygget på en moderne plattform på Kubernetes. Løsningen er utviklet i Kotlin på Spring Boot, med et brukergrensesnitt utviklet i React.

## Rolle: Fullstack-utvikler

I et team på 6–7 utviklet Amund backend-løsningene i Kotlin med Spring Boot, med kommunikasjon over HTTP gjennom REST-grensesnitt. Grensesnittet bruker generisk deserialisering og serialisering, slik at samme API kan benyttes for søknad om ulike helsesertifikater. API-ene brukes både av eksterne næringsaktører, autentisert via Maskinporten, og av Mattilsynets interne saksbehandlere i eget saksbehandlingssystem. Versjonering er løst med expand-contract for interne API-er og eksplisitt versjonering av eksterne.

Amund stod for datamodelleringen og brukte PostgreSQL gjennom hele systemet, med indeksering og jsonb for ustrukturerte data på tvers av ulike sertifikatsøknader. Han utviklet en egen hendelsesbasert arkitektur på PostgreSQL, med polling, retry og tilstandshåndtering som skiller innsending av søknader fra behandlingen av dem, og integrerte den mot RabbitMQ. Feilhåndtering ble løst med varsling og en egenutviklet retry-mekanisme. Resultatet var automatisk behandling av søknader om eksportsertifikater.

Systemet testes med enhetstester i JUnit, modulbaserte integrasjonstester med RestAssured og integrasjonstester mellom systemer, og Amund jobbet testdrevet. API-ene dokumenteres automatisk med Swagger.

Amund har utviklet frontend-løsningene i TypeScript med React. Han har brukt Redux for håndtering av state, React Hook Form for skjema og React Router for ruting. Brukervennlighet var et fokus, og styling ble i hovedsak gjort med styled-components og standard CSS. Brukergrensesnittet testes med Jest og bruker en reactive spring gateway for å nå backenden.

Amund utviklet også et avgiversystem som gjør at en virksomhet kan representere andre når dette er delegert i Altinn.

## Rolle: DevSecOps

Amund bygde leveransepipelinen med Gradle og Jenkins. Den bygger Docker-images som deployes på Kubernetes (Helm), gitt at pipelinen passerer test- og sikkerhetskrav. Systemet overvåkes med Grafana og Kibana på Elasticsearch.

Autentisering til løsningen skjer med OAuth 2.0 og JWT-tokens gjennom Keycloak, med integrasjon mot fellesløsninger som Maskinporten og ID-porten.

Teamet jobbet smidig med kort vei til produksjon og fulgte DevOps-prinsippene. Et stort fokus på å prioritere QA og holde Jira oppdatert var til stor hjelp for å holde flyten og smidigheten oppe. Confluence ble brukt til å dokumentere overordnet arkitektur og viktige avgjørelser. Prosjektet skulle først benytte en mikrotjenestearkitektur, men det ble faset ut til fordel for en vertikal arkitektur med isolerte mikrodomener som eventuelt kan trekkes ut i mindre applikasjoner. Dette ble gjort for å redusere vedlikeholdskostnadene.
