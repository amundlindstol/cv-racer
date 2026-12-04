---
title: Battly
customer: Hafslund Eco
from: 2022-07
to: 2022-08
# major = on the ring road, minor = hidden further out in the woods
size: major
tech: React, Azure, Redux, Highcharts
# Full list for the CV; tech above is the short list for the site (at most 4)
cvTech: React, Azure App Service, Azure DevOps, CSS, Webpack, Highcharts, JavaScript, TypeScript, ESLint, Tailwind CSS, ES6, Jest, OpenAPI Specification (Swagger), Material UI (MUI), dayjs, Axios, Prettier, Redux, Dokumentasjon, Redux Toolkit, React Router, Emotion, Create React App, React Testing Library, Azure Pipelines
coverAlt: alt
---

## Kunde

Hafslund Eco er et integrert energi- og infrastrukturkonsern eid 100 prosent av Oslo kommune. Selskapet driver både med Kraftproduksjon, Nettvirksomhet og Ny energi hvor man utnytter kompetansen i selskapene for å skape nye vekstmuligheter.

## Prosjekt

Hafslund hadde et ønske om å utvide sin kundesektor ved å tilby et nytt produkt innen strøm. Produktet består av muligheten til å kjøpe ett eller flere kraftige batterier man for eksempel kan oppbevare i kjelleren. Når batteriet blir installert vil batteriet lades eller tappes basert på svingninger i strømprisen og byggets strømforbruk. Løsningen skal sørge for en lavere strømpris og toppeffekt slik at man over lengre tid vil tjene på å ha benyttet løsningen. I tillegg vil batteriet kunne fungere som et "nødaggregat" og bidra til et mer stabilt strømnett.

Batteriet skulle kunne monitoreres og styres gjennom en webapp. Dashbordet skulle vise info som nåværende strømpris og kW på batteri og strømmåler med blant annet animert svg. Det skulle også lages en graf med historikk og prediksjon på kW i batteri og strømmåler, besparelse i kr, navigasjon og filtreringer. Prosjektet var en MVP og skulle ha et admin interface for å endre på batteriets terskler for lading og utlading før det eventuelt skulle tilgjengeliggjøres for alle brukere med tilgang.

## Rolle: Frontend-utvikler

Amund utviklet løsningen i React med komponentbiblioteket Material UI. Han brukte Redux Toolkit med thunks for state og API-kall, React Router for navigasjon, Highcharts for interaktive grafer med historikk og prediksjon, og dayjs for tidsperioder og tidssoner. Batteristatus ble vist med egne animerte SVG-ikoner. Bygg og utrulling gikk gjennom Azure Pipelines til Azure. Amund hadde frie tøyler når det kom til bruk av språk og verktøy, men valgte en trygg stack for å kunne overlevere MVPen uten å skape problemer for videre utvikling.

Som eneste front-end utvikler på prosjektet hadde Amund et stort ansvar for å sørge for at brukergrensesnittet ble levert som avtalt og innenfor estimert tid. Han var også veldig nøye med å holde koden ukomplisert og ryddig slik at neste utvikler ville få en smidig overgang uten behov for overlapp og gjennomgang av kode.
