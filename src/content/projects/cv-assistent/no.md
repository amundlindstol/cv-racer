---
title: CV-Assistent
customer: Webstep
from: 2025-01
to: 2025-05
# major = on the ring road, minor = hidden further out in the woods
size: major
tech: Kotlin, Spring AI, Azure OpenAI, SvelteKit
# Full list for the CV; tech above is the short list for the site (at most 4)
cvTech: Kotlin, Spring Boot, OpenID Connect (OIDC), OAuth 2.0, Kunstig intelligens (AI), Large Language Models (LLM), Azure Cosmos DB, Postman, Spring WebFlux, Spring Security, OpenAPI Specification (Swagger), Claude 3.5 Sonnet, ChatGPT API, Azure OpenAI Service, GitHub, JSON, Python, Vector Embeddings, Vector Similarity, Vector Database, LLM Prompting, MongoDB, Azure Key Vault, Spring AI, Terraform, Retrieval-augmented generation (RAG), OpenAI API, Azure Cloud Services, Flowcase, Huggingface, GitHub Copilot, SvelteKit, Svelte, TypeScript, Tailwind CSS, Skeleton UI, Kotlin Coroutines, kotlinx.serialization, Elasticsearch, Google Sheets API, Azure Container Apps, Azure Static Web Apps, Azure Container Registry, Azure Application Insights, Azure Log Analytics, Azure Machine Learning, Azure Managed Identity, Docker, GitHub Actions, Vitest, Keycloak
coverAlt: alt
---

## Kunde

Webstep er et konsulentselskap i Norge og Sverige som leverer spisskompetanse innen systemutvikling, skyløsninger, data og KI.

## Prosjekt

CV-Assistent er et internt verktøy som hjelper Websteps salgsteam med anbud. Når et anbud kommer inn, skal teamet raskt finne de konsulentene som passer best, og så skrive skreddersydde CV-er, kravmatriser og søknadstekster. Dette var tidligere manuelt og tidkrevende.

Løsningen henter alle CV-ene fra Flowcase, lagrer dem som embeddings i en vektordatabase og bruker språkmodeller i Azure OpenAI til å matche krav mot kompetanse og generere tekst. Prosjektet var en omskriving av en tidligere versjon til en ny stack i Kotlin, Spring Boot og SvelteKit, med infrastrukturen definert som kode i Azure.

## Rolle: Fullstack-utvikler

Amund designet og bygget den nye arkitekturen. Backend er skrevet i Kotlin med reaktiv Spring Boot (WebFlux og korutiner), og frontend i SvelteKit med TypeScript, Tailwind CSS og Skeleton UI. All infrastruktur i Azure er satt opp med Terraform: Container Apps for backend, Static Web Apps for frontend, Container Registry, Key Vault, Cosmos DB, Application Insights og Log Analytics. Utrulling skjer med GitHub Actions, som autentiserer mot Azure med føderert identitet (OIDC) og managed identity.

Kjernen er et RAG-oppsett bygget med Spring AI. Amund lagde en innlesingsjobb som synkroniserer CV-er fra Flowcase etter en skedulert CRON-jobb eller manuelt fra frontend, lager embeddings og lagrer dem i Azure Cosmos DB som vektorlager. Søket bruker vektorlikhet (KNN) til å finne konsulentene som passer best med et anbud, og kan filtreres på roller og kombineres med data om tilgjengelige konsulenter fra Google Sheets. Før Cosmos DB testet han Elasticsearch som søkemotor i en proof of concept. Han satte også opp en Azure Machine Learning-workspace i Terraform med en norsk zero-shot-modell (NB-BERT fra Hugging Face) for å kategorisere roller.

Med søket på plass genererer løsningen tilpassede CV-er og kravmatriser for hvert anbud. Amund lagde også en migrering som slår sammen rollene i Flowcase-dataene til et mindre og mer konsistent sett, slik at søket og kategoriseringen ble mer presise. Innlogging skjer med OpenID Connect mot Keycloak.
