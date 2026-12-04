---
title: CV Assistant
customer: Webstep
---

## Customer

Webstep is a consultancy in Norway and Sweden that provides specialist skills in software development, cloud, data and AI.

## Project

CV Assistant is an internal tool that helps Webstep's sales team with tenders. When a tender comes in, the team has to find the best-matching consultants quickly and then write tailored CVs, requirement matrices and proposal texts. This used to be manual and slow.

The solution pulls every CV from Flowcase, stores them as embeddings in a vector database, and uses language models in Azure OpenAI to match requirements against skills and to generate text. The project rewrote an earlier version on a new stack of Kotlin, Spring Boot and SvelteKit, with the infrastructure defined as code in Azure.

## Role: Full-stack developer

Amund designed and built the new architecture. The backend is written in Kotlin on reactive Spring Boot (WebFlux and coroutines), and the frontend in SvelteKit with TypeScript, Tailwind CSS and Skeleton UI. All Azure infrastructure is set up with Terraform: Container Apps for the backend, Static Web Apps for the frontend, Container Registry, Key Vault, Cosmos DB, Application Insights and Log Analytics. Deployment runs in GitHub Actions, which signs in to Azure with federated identity (OIDC) and managed identity.

The core is a RAG setup built with Spring AI. Amund wrote an ingestion job that syncs CVs from Flowcase on a scheduled CRON job or on demand from the frontend, creates embeddings and stores them in Azure Cosmos DB as a vector store. The search uses vector similarity (KNN) to find the consultants who best match a tender, and can be filtered on role and combined with data on available consultants from Google Sheets. Before Cosmos DB, he tested Elasticsearch as the search engine in a proof of concept. He also set up an Azure Machine Learning workspace in Terraform with a Norwegian zero-shot model (NB-BERT from Hugging Face) to categorise roles.

With the search in place, the solution generates tailored CVs and requirement matrices for each tender. Amund also wrote a migration that merges the roles in the Flowcase data into a smaller, consistent set, which made search and categorisation more precise. Sign-in uses OpenID Connect against Keycloak.
