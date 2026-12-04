---
title: Web solutions
customer: Norwegian Food Safety Authority
---

## Customer

The Norwegian Food Safety Authority is a governmental, nationwide regulatory body that contributes to ensuring consumers safe food and safe drinking water. They promote public health, plant health, fish health, and animal health, environmentally friendly production, and ethically responsible care of fish and animals. The Norwegian Food Safety Authority also has responsibilities related to cosmetics and medicines and oversees veterinary personnel.

The roles of the Norwegian Food Safety Authority are to develop proposals for, manage and guide about regulations, conduct risk-based supervision, communicate information and knowledge, and maintain preparedness. The Norwegian Food Safety Authority shall provide expert advice to the Ministry of Agriculture and Food, the Ministry of Fisheries and Coastal Affairs, and the Ministry of Health and Care Services.

## Project

The project delivers new digital solutions for employees, industries, and consumers. All of the Norwegian Food Safety Authority's online solutions are built on and managed through strategies and concepts that are outdated. It was time to revise these based on the Norwegian Food Safety Authority's strategy for 2020-2025 and other directives that have changed or will change in the future. The Norwegian Food Safety Authority also needs a more coordinated and efficient management of the content on the online solutions than what they had before.

Websites
The new web solutions for the Norwegian Food Safety Authority include the new mattilsynet.no. Most parts of the solution are developed in Java and TypeScript. The solution is built around a headless Enonic XP installation that stores and serves content through GraphQL APIs. These APIs can be consumed by various services at the Norwegian Food Safety Authority, or by third parties such as the Veterinary Institute.

The new mattilsynet.no is built in SvelteKit with Vite. SvelteKit was chosen because we want to serve as little JavaScript as possible to the frontend, and have world-class performance. The website is built with "progressive enhancement", which means that it still works even if JavaScript is not loaded in the browser. Xstate was used to model component state as Finite-state machines. This allows us to define all legal states for a component in advance. Events are used to trigger a transition to a new state. It also allows us to visualize complex logic in a simple way.

Form Builder
The team has created a form builder with more advanced functionality than the form builder already available in the CMS. Among other things, it is important for UX to have a form that spans multiple pages. The output of the form builder is a "json-schema", which can be used to validate that the json is in a legal format. We can use this json-schema both frontend and backend to validate input.

## Role: Fullstack developer

Guide
Amund has produced an open-source guide application for the CMS. He developed the application using graph theory and consistently focused on performance. By making the graph traversal algorithm available on the client-side, each click ended up taking just a few milliseconds. He also created a node-based graphical overview of guides with the option to test the guide and receive notifications about any deficiencies in the setup. The graphical overview is built with React Flow and dagre for automatic layout, and the app is published on Enonic Market so others can use it.

Integrations
Amund has integrated the CMS with the hearing system from the Norwegian Directorate for Education and Training. He has also integrated the CMS with MAKE for automatic distribution of newsletters based on content, news, and active regulatory processes. He has worked closely with MAKE to implement an RSS feed that is used to send scheduled and personalized newsletters.

Amund has integrated the CMS with critical csv files that are generated nightly by the legacy system at the Norwegian Food Safety Authority. The integration was done by writing isolated Java code that downloads the files and transforms them into Json format to easily replace the solution in the future. Scheduling with retry logic and notifications was used to increase speed and reduce risk.

Mussel Warning
Amund has created a new solution for mussel warnings. The solution was to replace a mobile app with a map, and the overview on the old website. The data foundation consisted of Excel sheets in various formats that are regularly received via email. The data then had to be manually plotted into 3 different systems. Since we had a tight deadline, a dynamic Excel template was created that could be uploaded to the CMS. The solution also includes a mobile-friendly OpenLayers map module. The Excel files are read and validated in the CMS with Apache POI.

Search
Amund has developed the search functionality on the Norwegian Food Safety Authority by crawling the websites and files that are publicly available. The solution also has a trigger function that ensures individual pages and related pages will be re-crawled if a new version of the page is published.

Design System
Amund has developed new components and maintained the Norwegian Food Safety Authority's design system. He has also implemented most of the front page on mattilsynet.no. The design system is developed with strict requirements for good accessibility. The components comply with the WCAG requirements and are regularly tested with, among other things, screen readers and keyboard navigation.

Performance
Amund was primarily responsible for improving the performance of the website. This was achieved through several iterations. He refactored a single GraphQL query into smaller fragments and analyzed the performance of the various fragments. Thus, he made important changes to the queries and the backend to enhance performance. He also moved caching from code to the network layer with nginx, and enabled the modification of cache headers for individual content on the website from the CMS interface.

Form
Amund has contributed to developing an advanced form builder that enables anyone with access to create forms in the CMS. The application also supports multiple validations for all possible input fields using the Ajv schema validator. The form builder also allows for image uploads and address lookups with validation, and works without Javascript on the client side. The form can be submitted to any API, or sent via email if the recipient lacks infrastructure.

Maintenance
Amund has conducted several major refactorings and updates to ensure a longer lifespan for the project. Among other things, he has consolidated everything related to GraphQL into a separate adapter package to keep logic separated and potentially publish the package so that anyone can retrieve information from mattilsynet.no without writing a line of GraphQL. A version of this adapter solution was also created for Next by the CMS provider. He also gathered several projects into a monorepo without losing Git history, and set up automatic jobs that make parts of the monorepo open source.

Testing
Amund built the test setup for the frontend: unit tests with Vitest and Testing Library, API mocking with Mock Service Worker (MSW), end-to-end tests in Playwright with automatic accessibility checks through axe-core, and visual regression tests with Percy. Test coverage is reported to Codecov.

Open-source contributions
Amund has contributed to several of Enonic's open-source apps that Mattilsynet uses. He fixed bugs in the Explorer search engine, added configuration for URL patterns in the Guillotine GraphQL API, and added new options to the RSS and sitemap apps.

AI tools
Amund used GitHub Copilot under the customer's licence and in line with the customer's guidelines. He used it for drafts and for generating test cases, in small and focused changes, and reviewed and edited all code himself. Sensitive files such as .env were excluded, so secrets were never sent to the tool.

## Role: DevSecOps

Infrastructure and CI/CD
Amund has been responsible for all CI/CD and infrastructure in the team. Shortly after starting, he ensured that the team was the first to move existing infrastructure from on-prem to GCP. This was carried out using terraform, docker, and Github Actions. Amund has set up several servers to solve problems for the team. Among other things, he has set up an NGINX reverse proxy, Unleash feature toggle, and an FTPS server to quickly resolve a critical deficiency with integration to the legacy system.

Amund has written complex jobs to automatically roll out code across various environments and cloud platforms. He has implemented automatic rollback if certain e2e tests fail. There is also automatic versioning and status updates that are linked to Slack. The design system is deployed as isolated CSS, Svelte, or React packages to NpmJs and GitHub's package registry. When the design system receives new versions, it will also automatically create a pull request for package updates in projects that use the design system.

Amund has set up an NGINX reverse proxy to facilitate a gradual transition from the old to the new website. By redirecting network traffic to a proxy, it became easy to partially route old content to new. The proxy was also used for caching and to directly route certain paths to the CMS.

Security
Amund has conducted several risk and vulnerability analyses on internal and external systems. He has identified several opportunities for improvement and implemented these. Among other things, he has implemented SSO for the CMS and synchronized groups and permissions with Microsoft Graph API. By doing this, he opened up read access for most and granulated write permissions for certain teams. He also implemented Content Security Policy for the frontend and security headers, which later stopped a potential XSS attack he discovered. He also ensures to keep track of critical CVEs that affect the project and mitigate these. The GCP infrastructure is protected by Cloud Armor (WAF) in front of the load balancers.

Amund has conducted stress testing for all system entry points. After thorough testing, he adjusted scaling and memory to become optimal for achieving high performance at low cost. He has also ensured monitoring of the applications by collecting logs from various systems into a "sink", and has set up multiple alerts to Slack about potential DDOS attacks and critical errors in the code.
