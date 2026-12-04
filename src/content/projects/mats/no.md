---
title: Tilsynssystemet MATS
customer: Mattilsynet
from: 2020-04
to: 2021-10
# major = on the ring road, minor = hidden further out in the woods
size: major
# featured = one of the biggest projects, starred in the project list
featured: true
tech: Java, Oracle, Hibernate, REST
# Full list for the CV; tech above is the short list for the site (at most 4)
cvTech: Java, Java EE, EJB, Jenkins, REST, SQL, Confluence, Jira, Scrum, XML, Git, Groovy, Bitbucket, JSON, JSP, WSDL, JBoss, SOAP, TestNG, Hibernate, Apache Maven, Flyway, HTML, Java Database Connectivity (JDBC), JSON Web Token (JWT), Keycloak, OAuth 2.0, ID-porten, Mockito, GeoJSON, JAX-WS, Oracle, SoapUI, Shell script, SonarQube, WildFly, ePhorte, WSL2, CSS, JavaScript, Docker, Postman, Swagger, Kotlin, Spring Boot, Spring Cloud OpenFeign, Jira REST API, Bitbucket REST API, JFrog Artifactory, Webhooks, Jib, detekt, OWASP Dependency-Check, JaCoCo, Logstash, Ansible AWX
coverAlt:
---

## Kunde

Mattilsynet er et statlig, landsdekkende forvaltningsorgan som er med på å sikre forbrukerne trygg mat og trygt drikkevann. De skal fremme folke-, plante- , fiske- og dyrehelse, miljøvennlig produksjon og etisk forsvarlig hold av fisk og dyr. Mattilsynet har også oppgaver tilknyttet kosmetikk og legemiddel og fører tilsyn med dyrehelsepersonell.

Mattilsynet sine roller er å utarbeide framlegg til, forvalte og rettlede om regelverk, føre et risikobasert tilsyn, formidle informasjon og kunnskap og ha beredskap. Mattilsynet skal gi faglige råd til Landbruks- og matdepartementet, Fiskeri- og kystdepartementet og Helse- og omsorgsdepartementet.

## Prosjekt

MATS er Mattilsynets tilsynssystem, og benyttes daglig av ansatte i Mattilsynet. MATS er virksomhetskritisk og understøtter Mattilsynets mandat og oppgaver knyttet til tilsyn og ivaretakelse av blant annet matsikkerhet og dyrevelferd. Kontroll i forbindelse med eksport og import av dyr og innsatsvarer som for eksempel fisk og fiskevarer utgjør en betydelig verdiskapning.

I MATS ligger det betydelig funksjonalitet for å ivareta Mattilsynets oppgaver, og løsningen innehar et stort antall integrasjonspunkter og samhandling mot flere offentlige virksomheter og øvrige kommersielle aktører. Tilsynssystemet MATS inkluderer egen skjematjeneste som er primærkanal for henvendelser til Mattilsynet, kartapplikasjon samt rapporteringsløsning. Løsningen er svært sentral i Mattilsynets virksomhet, og understøtter blant annet oppgaver innen inspeksjoner, revisjoner, prøvetaking, søknadsbehandling og godkjenning, rapportering, klagesaksbehandling, dokumentbehandling og gjenfinning av data.

MATS er utviklet som en tre-delt arkitektur på Java plattformen, med Oracle som databaseplattform. Skjematjenesten er utviklet i Java Spring, og integrasjonene består hovedsakelig av SOAP-baserte web servicer og REST-tjenester.

## Rolle: Backend-utvikler

Som Javautvikler jobbet Amund med flere sentrale deler av MATS. Han tok et tidlig ansvar for ikke-funksjonelle oppgaver for å tilegne seg bred kunnskap om domenet, teknologiene og løsningene som er benyttet i det massive systemet. Amund utførte oppgaver som krevde kreativ fremgangsmåte og rask tilegning av nye kunnskaper.

## Rolle: Security Champion

I Mattilsynet har Amund fungert som "Security Champion", som innebærer et kontinuerlig fokus på sikkerhet gjennom hele utviklingsløpet. Ansvaret innebar sikkerhet i kode og arkitektur, sikkerhet på on-prem servere og autentisering for gamle og nye løsninger. Som Security Champion har Amund også hatt det overordnede ansvaret om å skape, og holde teamet interessert i å tenke sikkerhet. Samtidig som Amund spredte kunnskap og engasjement ble tiden blant annet brukt til gjennomgang av kodeanalyser, versjonering av bibliotek, følge med på, og mitigere nye CVEer.

## Rolle: DevOps - Automatisering av prosesser

Amund har hatt en stor rolle innen automatisering. Han har jobbet iherdig for å automatisere vekk manuelle prosesser slik at utviklerene kan bruke mindre tid på unødvendige tastetrykk og "context switching".

Verktøyene han ble godt kjent med var Jenkins, groovy, Kotlin, bash script, AWX, Atlassian API. Amund automatiserte mange småjobber og endte opp med å lage en Jenkins jobb som kuttet ned leveransetiden fra en dag til en halvtime.

Han bygde også et eget automatiserings-API i Kotlin og Spring Boot. API-et tar imot webhooks fra Bitbucket når kode merges, finner de tilknyttede Jira-sakene og oppdaterer dem med produksjonsdato, fix-version og status gjennom REST-API-ene til Jira, Bitbucket og Artifactory. Slik ble leveransenotatet for hver release generert automatisk. API-et ble bygget med Jib, sjekket med detekt, JaCoCo og OWASP Dependency-Check, og rullet ut gjennom Jenkins.

## Rolle: Releasemanager

Som releasemanager hadde Amund ansvaret for å levere nye versjoner av MATS. Rollen gikk ut på å ha oversikt over når og hva som skulle leveres, for å så opprette en ny versjon og levere denne sammen med et leveransenotat med eventuelle endringer i konfigurasjon eller DB. Siden Amund også jobbet mye på med automatisering av prosesser var denne rollen sentral i forhold til å kunne identifisere hvilke alle manuelle steg som kunne la seg automatiseres vekk.
