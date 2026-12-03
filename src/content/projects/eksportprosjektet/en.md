---
title: The export project
customer: Norwegian Food Safety Authority
---

## Customer

The Norwegian Food Safety Authority is a governmental, nationwide administrative body that contributes to ensuring consumers safe food and safe drinking water. They promote public health, plant health, fish health, and animal health, environmentally friendly production, and ethically responsible care of fish and animals. The Norwegian Food Safety Authority also has responsibilities related to cosmetics and medicines and supervises veterinary professionals.

The roles of the Norwegian Food Safety Authority are to develop proposals for, manage and guide about regulations, conduct risk-based supervision, communicate information and knowledge, and maintain preparedness. The Norwegian Food Safety Authority shall provide expert advice to the Ministry of Agriculture and Food, the Ministry of Fisheries and Coastal Affairs, and the Ministry of Health and Care Services.

## Project

The export project marks the beginning of a system to improve the reporting of exports to the Norwegian Food Safety Authority. In this effort, functionality is being moved out of the Food Safety Authority's supervision system (MATS) and into separate applications. These applications involve the removal of manual processes for pre-approvals and the automation and simplification of issuing health certificates for export. The applications take into account both the Norwegian Food Safety Authority's mission and the industry's requirements for reporting export consignments. The products being created are standalone applications with full integration with surrounding systems, including the Food Safety Authority's own, such as MATS. The largest part of the project is developing a Minimum Viable Product (MVP) to receive information about export consignments partly mechanically and partly through a new user interface for both external stakeholders and internal resources at the Norwegian Food Safety Authority.

The technical solution is service-oriented, built on a modern platform on Kubernetes. The solution is developed in Kotlin on Spring Boot, with a user interface developed in React.

## Role: Full-stack developer

In a team of 6–7, Amund developed the backend in Kotlin with Spring Boot, communicating over HTTP through REST interfaces. The interface uses generic deserialization and serialization, so the same API can be used to apply for different health certificates. The APIs are used both by external businesses, authenticated through Maskinporten, and by the Food Safety Authority's own caseworkers in their case-handling system. Versioning uses expand-contract for internal APIs and explicit versioning for external ones.

Amund owned the data modelling and used PostgreSQL throughout the system, with indexing and jsonb for unstructured data across the different certificate applications. He built an event-based architecture on PostgreSQL, with polling, retries and state handling that separates receiving applications from processing them, and integrated it with RabbitMQ. Errors are handled with alerting and a custom retry mechanism. The result was automatic processing of export certificate applications.

The system is tested with unit tests in JUnit, module-level integration tests with RestAssured and integration tests between systems, and Amund worked test-driven. The APIs are documented automatically with Swagger.

Amund built the frontend in TypeScript with React, using Redux for state, React Hook Form for forms and React Router for routing. Usability was a focus, and styling was mainly done with styled-components and plain CSS. The UI is tested with Jest and reaches the backend through a reactive Spring gateway.

Amund also built a delegation system that lets a business act on behalf of others when this has been delegated in Altinn.

## Role: DevSecOps

Amund built the delivery pipeline with Gradle and Jenkins. It builds Docker images that are deployed to Kubernetes (Helm), provided the pipeline passes test and security requirements. The system is monitored with Grafana and Kibana on Elasticsearch.

Authentication uses OAuth 2.0 and JWT tokens through Keycloak, integrated with the national common services Maskinporten and ID-porten.

The team worked agile with a short path to production and followed DevOps principles. A strong focus on prioritising QA and keeping Jira up to date helped keep the flow going. Confluence was used to document the overall architecture and key decisions. The project first set out to use microservices, but moved to a vertical architecture with isolated micro-domains that can later be split into smaller applications. This was done to lower maintenance costs.
