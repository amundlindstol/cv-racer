---
title: Syntetisk testdata
customer: Mattilsynet
from: 2021-06
to: 2021-09
# major = on the ring road, minor = hidden further out in the woods
size: major
tech: Python, SQLAlchemy, Oracle, PostgreSQL, Docker, PyTest, GDPR
# Full list for the CV; tech above is the short list for the site
cvTech: SQLAlchemy, SQL, Python, Object Relational Mapping (ORM), Docker, Oracle SQL Developer, PostgreSQL, Oracle Database, Personvern / GDPR, Syntetiske data, Domenedrevet design (DDD), Enhetstesting, Bitbucket, Confluence, Jira, PyTest, Dokumentasjon
coverAlt: alt
---

## Kunde

Mattilsynet er et statlig, landsdekkende forvaltningsorgan som er med på å sikre forbrukerne trygg mat og trygt drikkevann. De skal fremme folke-, plante- , fiske- og dyrehelse, miljøvennlig produksjon og etisk forsvarlig hold av fisk og dyr. Mattilsynet har også oppgaver tilknyttet kosmetikk og legemiddel og fører tilsyn med dyrehelsepersonell.

Mattilsynet sine roller er å utarbeide framlegg til, forvalte og rettlede om regelverk, føre et risikobasert tilsyn, formidle informasjon og kunnskap og ha beredskap. Mattilsynet skal gi faglige råd til Landbruks- og matdepartementet, Fiskeri- og kystdepartementet og Helse- og omsorgsdepartementet.

## Prosjekt

Løsningen er et system for syntetisk testdata. Systemet gir muligheter for å bytte ut produksjonsdata til fordel for GDPR-vennlig testdata til bruk under testing og utvikling. Systemet ble laget for Mattilsynet og er kompatibelt med Mattilsynets tilsynssystem (MATS).

Metodikken bygger på å populere en tom database med generert data som opprettholder begrensninger i database samt begrensninger i MATS. Systemet er ikke laget med bruk av AI grunnet den komplekse databasestrukturen og skranker i MATS som ofte er kontekstbasert og ikke kan observeres i databaseskranker.

Systemet er utviklet med muligheter for å koble på AI/ML og/eller tredjeparts-API'er som syntetisk folkeregister, for genereringen av syntetiske data. Systemet er første del av et større prosjekt for å bytte ut all produksjonsdata med anonymisert testdata hos Mattilsynet. Det har tidligere blitt syntetisert testdata for domenet Vannverk. I denne iterasjonen ble det utviklet testdata for husdyrregisteret. Ved videre utvikling av prosjektet vil flere domener inkluderes i systemet.

## Rolle: Backend-utvikler

Amund har utviklet et system for å generere syntetiske testdata for husdyrregisteret i Mattilsynet. Husdyrregisteret er et av de største domene i Mattilsynet og berører mange av de sentrale objektene i Mattilsynets database. Rollen som utvikler innebar å utforme oppgavene og løsningene fra et teknisk standpunkt, samt ta del i alle beslutninger/avklaringer rundt hvordan løsningen skal se ut. Arbeidet ble utført sammen med én annen utvikler, noe som åpnet muligheten for å være ekstremt smidig og benytte lengre sesjoner med parprogrammering.

Teknologien bygger på ORM-biblioteket SQLAlchemy i python 3.8 og benytter seg av et factory-design i en IoC-container hvor spesifikasjoner for generering enkelt kan settes av brukeren. Den genererte dataen kjøres gjennom flere validatorer som forkaster data som ikke er gyldige for persistering. Systemet er også laget med funksjonalitet for å spinne opp ett lett Oracle docker image som kopierer og installerer nødvendige drivere, scripts og flywayscript. Docker imaget som ble opprettet ble tilrettelagt og klargjort for å kunne deployes til kubernetes gjennom Jenkins. Systemet inkluderer et adapter-design for generering og konvertering av testdata til bruk av tredjeparts leverandører som kan ha interesse generert testdata. Kildekode og versjonskontroll ble håndtert gjennom Git og Bitbucket.
