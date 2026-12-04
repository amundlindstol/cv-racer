---
title: Givy
customer: Givy
from: 2025-03
to: 2025-04
# major = on the ring road, minor = hidden further out in the woods
size: major
tech: Kotlin, Ktor, Next.js, Terraform
# Full list for the CV; tech above is the short list for the site (at most 4)
cvTech: Kotlin, Ktor, React, TypeScript, JavaScript, Azure Cloud Services, Terraform, Vipps, SEO, OAuth 2.0, GitHub, GitHub Actions, Postman, OpenAPI, Docker, REST, Kotest, Squidex, TanStack Query, Radix UI, GitHub Copilot, Next.js, Exposed, Azure SQL Database, Azure Container Apps, Azure Front Door, Azure Static Web Apps, Azure Container Registry, Azure Key Vault, Azure Managed Identity, Tailwind CSS, shadcn/ui, React Hook Form, Turbopack, Netty
cover: covers/givy.png
coverAlt:
---

## Kunde

Givy er en veldedig organisasjon som gjør det mulig for bedrifter, organisasjoner og enkeltpersoner å opprette innsamlingssaker der hvem som helst kan bidra med en donasjon til saken.

## Prosjekt

Givy hadde fra før en app. Prosjektet var å lage en nettside ved siden av appen, slik at hvem som helst kan åpne en innsamlingsaksjon fra en delt lenke eller QR-kode og donere direkte med Vipps, uten å laste ned appen.

## Rolle: Fullstack-utvikler

Amund bygde løsningen fra backend til infrastruktur. Backend er skrevet i Kotlin med Ktor, og bruker Exposed mot en Azure SQL-database. Frontend er skrevet i React og TypeScript med Tailwind CSS og shadcn/ui.

Amund integrerte mot Vipps ePayment-API-et for donasjoner, med hele flyten fra betalingsforespørsel til tilbakekall og capture, og håndtering av avbrutte betalinger. Registrerte donasjoner lagres i databasen, slik at nettsiden kan vise hvor mye hver aksjon og organisasjon har samlet inn. Han la også til feilmeldinger med feil-ID for enklere feilsøking, validering av input og cache-headere for å avlaste backend.

For å få gode forhåndsvisninger når lenker deles i sosiale medier, migrerte Amund frontenden fra en ren React-app til Next.js med Server Side Rendering (SSR), slik at OpenGraph- og SEO-metadata genereres på serveren for hver aksjon.

All infrastruktur er satt opp med Terraform i Azure: Container Apps for backend, Static Web Apps for frontend, Azure Front Door med eget domene, Container Registry, Key Vault og Log Analytics. Bygg og utrulling kjører i GitHub Actions med føderert identitet mot Azure.
