import { project } from '../types';

export default project({
  slug: 'bestillingssloyfe-for-sertfikater',
  from: '2019-06',
  to: '2020-04',
  // 'major' = on the ring road, 'minor' = hidden further out in the woods.
  size: 'major',
  tech: ['Java', 'Spring Boot', 'Microservices', 'Oracle SQL', 'Dropwizard', 'Flyway', 'Docker', 'JUnit'],
  cover: 'covers/bestillingssloyfe-for-sertfikater.jpg',
  coverAlt: `alt`,
  no: {
    title: `Bestillingssløyfe for sertifikater`,
    customer: `Buypass AS`,
    customerText: `Buypass er en bedrift som utvikler løsninger for elektronisk ID, e-signatur og betaling. Buypass startet som en sertifikat forvalter i 2001 og er en av de få rotsertifikat-forvalterne i verden.`,
    projectText: `Målet med bestillingssløyfe-prosjektet var å kutte ned tiden det tar for bestilling, produksjon, og utsteding av sertifikater. Løsningen bestod av et bestillingssløyfe-API for eksisterende og nye sertifikater. APIet er primært utviklet i Java med Spring Boot. Det langsiktige målet med bestillingssløyfen var å fornye stacken av eksisterende bestillingsløsninger, automatisere steg som tidligere var manuelle, og helautomatisere SSL bestilling, betaling, produksjon og utsteding slik at åpne API kan benyttes.`,
    roles: [
      { title: `Backend-utvikler`, text: `I rollen som backend utvikler i team TLS hos Buypass var Amund ansvarlig for utvikling og korrigering av backend til bestillingssløyfen der relevante mikroservicer ble brukt for å bestille sertifikater. Amund arbeidet selvstendig og hadde ansvar for design av flyt og API for nye servicer hos Buypass. De nye servicene som ble tatt i bruk under prosjektets varighet var kortbetaling, integrasjon mot Digipost og integrasjon mot det danske oppslaget for organisasjoner: VIRK. Innenfor vedlikeholdsprosjektet var validering av data, feilhåndtering, logging, fjerning av avhengigheter, dockerisering, bugfixing, arkitekturdesign og API for nye servicer svært sentralt.

Amund arbeidet mot en svært stor Oracle SQL-database, med vekt på spørringsytelse, validering av data og feilhåndtering i et sikkerhetskritisk system. Buypass er en av verdens få rotsertifikat-forvaltere og har blant annet ansvar for transaksjoner for Norsk Tipping.` },
    ],
  },
  en: {
    title: `Certificate ordering loop`,
    customer: `Buypass AS`,
    customerText: `Buypass is a company that develops solutions for electronic ID, e-signature, and payment. Buypass started as a certificate authority in 2001 and is one of the few root certificate authorities in the world.`,
    projectText: `The goal of the order loop project was to reduce the time it takes for ordering, production, and issuance of certificates. The solution consisted of an order loop API for existing and new certificates. The API is primarily developed in Java with Spring Boot. The long-term goal of the order loop was to renew the stack of existing ordering solutions, automate steps that were previously manual, and fully automate SSL ordering, payment, production, and issuance so that open APIs can be utilized.`,
    roles: [
      { title: `Backend developer`, text: `In the role of backend developer in team TLS at Buypass, Amund was responsible for the development and correction of the backend for the ordering loop where relevant microservices were used to order certificates. Amund worked independently and was responsible for the design of flow and API for new services at Buypass. The new services that were utilized during the project's duration included card payments, integration with Digipost, and integration with the Danish registry for organizations: VIRK. Within the maintenance project, data validation, error handling, logging, removal of dependencies, dockerization, bug fixing, architectural design, and API for new services were very central.

Amund worked against a very large Oracle SQL database, with an emphasis on query performance, data validation and error handling in a security-critical system. Buypass is one of the world's few root certificate authorities and handles, among other things, transactions for Norsk Tipping.` },
    ],
  },
});
