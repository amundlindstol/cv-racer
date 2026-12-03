---
title: Certificate ordering loop
customer: Buypass AS
---

## Customer

Buypass is a company that develops solutions for electronic ID, e-signature, and payment. Buypass started as a certificate authority in 2001 and is one of the few root certificate authorities in the world.

## Project

The goal of the order loop project was to reduce the time it takes for ordering, production, and issuance of certificates. The solution consisted of an order loop API for existing and new certificates. The API is primarily developed in Java with Spring Boot. The long-term goal of the order loop was to renew the stack of existing ordering solutions, automate steps that were previously manual, and fully automate SSL ordering, payment, production, and issuance so that open APIs can be utilized.

## Role: Backend developer

In the role of backend developer in team TLS at Buypass, Amund was responsible for the development and correction of the backend for the ordering loop where relevant microservices were used to order certificates. Amund worked independently and was responsible for the design of flow and API for new services at Buypass. The new services that were utilized during the project's duration included card payments, integration with Digipost, and integration with the Danish registry for organizations: VIRK. Within the maintenance project, data validation, error handling, logging, removal of dependencies, dockerization, bug fixing, architectural design, and API for new services were very central.

Amund worked against a very large Oracle SQL database, with an emphasis on query performance, data validation and error handling in a security-critical system. Buypass is one of the world's few root certificate authorities and handles, among other things, transactions for Norsk Tipping.
