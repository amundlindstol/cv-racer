---
title: Bestillingssløyfe for sertifikater
customer: Buypass AS
from: 2019-06
to: 2020-04
# major = on the ring road, minor = hidden further out in the woods
size: major
tech: Java, Spring Boot, Microservices, Oracle SQL, Dropwizard, Flyway, Docker, JUnit
# Full list for the CV; tech above is the short list for the site
cvTech: Java, Spring Boot, Microservices, SQL, Tomcat, Scrum, Struts, Kanban, Dropwizard, Flyway, REST, Kibana, SonarQube, Log4j, Git, Apache Maven, Docker, Mockito, JUnit, Docker Compose, Postman, Oracle SQL, Oracle
cover: covers/bestillingssloyfe-for-sertfikater.jpg
coverAlt: alt
---

## Kunde

Buypass er en bedrift som utvikler løsninger for elektronisk ID, e-signatur og betaling. Buypass startet som en sertifikat forvalter i 2001 og er en av de få rotsertifikat-forvalterne i verden.

## Prosjekt

Målet med bestillingssløyfe-prosjektet var å kutte ned tiden det tar for bestilling, produksjon, og utsteding av sertifikater. Løsningen bestod av et bestillingssløyfe-API for eksisterende og nye sertifikater. APIet er primært utviklet i Java med Spring Boot. Det langsiktige målet med bestillingssløyfen var å fornye stacken av eksisterende bestillingsløsninger, automatisere steg som tidligere var manuelle, og helautomatisere SSL bestilling, betaling, produksjon og utsteding slik at åpne API kan benyttes.

## Rolle: Backend-utvikler

I rollen som backend-utvikler i team TLS hos Buypass var Amund ansvarlig for utvikling og korrigering av backend til bestillingssløyfen, der relevante mikroservicer ble brukt for å bestille sertifikater. Amund arbeidet selvstendig og hadde ansvar for design av flyt og API for nye servicer hos Buypass. De nye servicene som ble tatt i bruk under prosjektets varighet var kortbetaling, integrasjon mot Digipost og integrasjon mot det danske oppslaget for organisasjoner: VIRK. Innenfor vedlikeholdsprosjektet var validering av data, feilhåndtering, logging, fjerning av avhengigheter, dockerisering, bugfixing, arkitekturdesign og API for nye servicer svært sentralt.

Amund arbeidet mot en svært stor Oracle SQL-database, med vekt på spørringsytelse, validering av data og feilhåndtering i et sikkerhetskritisk system. Buypass er en av verdens få rotsertifikat-forvaltere og har blant annet ansvar for transaksjoner for Norsk Tipping.
