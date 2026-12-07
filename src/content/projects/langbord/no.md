---
title: Langbord
tagline: Egen nettside til bryllupet, uten at jeg må lage den
hobby: true
from: 2026-08
to: 2026-10
size: major
tech: Enonic XP, Next.js, TypeScript, Stripe
cvTech: Enonic XP, Next.js, React, TypeScript, GraphQL, Guillotine, Gradle, Stripe, JSON Web Token (JWT), Docker, Docker Compose, Cloudflare, GitHub Actions, Unraid
cover: covers/langbord.jpg
coverAlt: Forsiden til langbord.no
---

## Prosjekt

Når vennene mine gifter seg, trenger de en nettside. I stedet for å lage en ny for hånd hver gang, lagde jeg [langbord.no](https://langbord.no), der de kan lage den selv.

Man setter sammen siden av ferdige blokker, velger farger og eget domene, og deler lenken. Gjestene svarer på invitasjonen og deler bilder uten app, konto eller passord. Vertskapet får gjesteliste, e-post til alle gjestene, Save the Date-kort og egen tilgang for toastmasteren. Det er gratis å prøve, og man betaler én gang når siden skal publiseres.

## Rolle: Eneste utvikler

Jeg har laget alt fra design og betaling til drift, med mindre hjelp fra KI enn i de nyere hobbyprosjektene.

Innholdet ligger i Enonic XP, brukt som headless CMS, og nettsidene er bygget i Next.js med data over GraphQL. Hver kunde får sitt eget prosjekt i Enonic, adskilt fra de andre. Det opprettes automatisk, så en ny side krever ingenting av meg. Betalingen går gjennom Stripe.

Systemet kjører i Docker på min egen server hjemme, bak en Cloudflare-tunnel, og bygges i GitHub Actions.
