---
title: The supervision system MATS
customer: Norwegian Food Safety Authority
---

## Customer

The Norwegian Food Safety Authority is a governmental, nationwide administrative body that contributes to ensuring consumers safe food and safe drinking water. They promote public health, plant health, fish health, and animal health, environmentally friendly production, and ethically responsible care of fish and animals. The Norwegian Food Safety Authority also has responsibilities related to cosmetics and medicines and supervises veterinary personnel.

The roles of the Norwegian Food Safety Authority are to develop proposals for, manage and guide about regulations, conduct risk-based supervision, communicate information and knowledge, and maintain preparedness. The Norwegian Food Safety Authority shall provide expert advice to the Ministry of Agriculture and Food, the Ministry of Fisheries and Coastal Affairs, and the Ministry of Health and Care Services.

## Project

MATS is the Norwegian Food Safety Authority's supervision system, and is used daily by employees at the Food Safety Authority. MATS is mission-critical and supports the Food Safety Authority's mandate and tasks related to supervision and the safeguarding of, among other things, food safety and animal welfare. Control in connection with the export and import of animals and inputs such as fish and fish products constitutes significant value creation.

MATS contains significant functionality to support the Norwegian Food Safety Authority's tasks, and the solution has a large number of integration points and interactions with several public enterprises and other commercial actors. The inspection system MATS includes its own form service which is the primary channel for inquiries to the Norwegian Food Safety Authority, a map application, and a reporting solution. The solution is very central to the Norwegian Food Safety Authority's operations, and supports tasks including inspections, audits, sampling, application processing and approval, reporting, complaint case processing, document management, and data retrieval.

MATS is developed as a three-tier architecture on the Java platform, with Oracle as the database platform. The form service is developed in Java Spring, and the integrations mainly consist of SOAP-based web services and REST services.

## Role: Backend developer

As a Java developer, Amund worked on several key parts of MATS. He took on early responsibility for non-functional tasks to acquire a broad knowledge of the domain, the technologies, and the solutions used in the massive system. Amund performed tasks that required a creative approach and quick acquisition of new knowledge.

## Role: Security Champion

At the Norwegian Food Safety Authority, Amund has functioned as a "Security Champion", which involves a continuous focus on security throughout the entire development process. The responsibility included security in code and architecture, security on on-prem servers, and authentication for old and new solutions. As a Security Champion, Amund also had the overarching responsibility to create, and keep the team interested in thinking about security. While Amund spread knowledge and engagement, time was also spent on reviewing code analyses, versioning libraries, monitoring, and mitigating new CVEs.

## Role: DevOps - Automation of processes

Amund has played a significant role in automation. He has worked diligently to automate away manual processes so that developers can spend less time on unnecessary keystrokes and "context switching".

The tools he became well acquainted with were Jenkins, groovy, Kotlin, bash script, AWX, Atlassian API. Amund automated many small tasks and ended up creating a Jenkins job that cut down the delivery time from one day to half an hour.

He also built a dedicated automation API in Kotlin and Spring Boot. The API receives webhooks from Bitbucket when code is merged, finds the related Jira issues, and updates them with production date, fix version and status through the Jira, Bitbucket and Artifactory REST APIs. This made the release note for each release generate itself. The API was built with Jib, checked with detekt, JaCoCo and OWASP Dependency-Check, and deployed through Jenkins.

## Role: Release Manager

As a release manager, Amund was responsible for delivering new versions of MATS. The role involved keeping track of when and what was to be delivered, then creating a new version and delivering it along with a delivery note detailing any changes in configuration or DB. Since Amund also worked extensively with process automation, this role was central in identifying all the manual steps that could be automated away.
