---
title: Idébanken
customer: NAV (Norwegian Labour and Welfare Administration)
---

## Customer

Idébanken is a service from NAV that offers tools, knowledge and inspiration for creating a better working environment and reducing sick leave in Norwegian workplaces.

## Project

The project modernised and upgraded NAV's Idébanken website to establish a new, scalable and future-proof platform. The goal was to improve both the structure and user experience for end users, and content management for editors. The solution is built on a modern architecture where frontend and backend are decoupled, to ensure high performance, good search engine optimisation (SEO) and strict compliance with accessibility (UU/WCAG) requirements.

## Role: Full-stack developer

Amund had a central role in building the new architecture for Idébanken. He worked where the Java-based CMS platform Enonic XP meets modern frontend frameworks. He implemented a headless content model that serves content through APIs to a Next.js application set up with both Static Site Generation (SSG) and Single Page Application (SPA) behaviour for the best performance. Amund built specialised features such as "Lynkurs", an interactive module that lets editors build short courses directly in the CMS, and a custom Qbrick integration for reel-style video. He also implemented structured data (Schema.org) for SEO and built an in-house cookie consent solution that protects privacy without hurting the user experience. He added newsletter signup through MAKE, and let editors run on-site surveys with Skyra.

For complex search needs, Amund built a backend service in Kotlin and Spring Boot. It connects the content platform to OpenSearch and gives fast, relevant results. He also explored Vertex AI to enrich search with machine learning. He set up Metabase dashboards (fed by Umami data) to give editors insight into user behaviour.

Amund was responsible for deployment and operations on NAV's cloud platform, NAIS (GCP). This meant setting up GitHub Actions pipelines for continuous delivery and resource provisioning. Security ran through the whole project: he implemented SSO with Microsoft Entra ID, configured strict Content Security Policy (CSP) headers and hardened the infrastructure. During the migration to the new platform he handled DNS repointing and advanced rewrites, and made sure the solution was sized for high traffic. He also contributed substantially to the accessibility statement and made sure every technical solution met strict accessibility requirements, using tools such as Siteimprove.

## Role: Tech Lead

As Tech Lead, Amund owned the strategic technology choices and the technical direction of the project. To give the customer long-term maintainability, he recommended and chose Next.js and Kotlin. These choices match the rest of NAV's technology landscape, so other NAV teams can easily help with maintenance and further development without a steep learning curve.

Amund was a key adviser in shaping the product and proactively challenged the customer to find the best solutions. When the customer was unsure about the effort of building their own slideshow module and considered keeping a third-party solution, Amund built a complete proof of concept in a single day. That gave the customer the confidence to go for a custom, in-house solution with full control over the user experience. Likewise, he advised against an expensive third-party cookie consent tool. He showed that the Content Security Policy would block code-free changes anyway, and won support for building an in-house solution, saving the customer licence costs without losing functionality.

The team had not worked as a dedicated product team before, so Amund took responsibility for shaping how it worked. He set up an agile structure with weekly team meetings, close daily syncs between tech, design and the product owner, and monthly retrospectives. By continually adjusting the meeting structure to where the project was, he helped build a mature product culture. The result was predictable, transparent progress that the customer felt confident in, and a team that could adapt quickly when needs changed.

A critical part of the role was making the value of technical improvements visible to management. Amund successfully argued for prioritising CI/CD pipeline improvements, which opened up the deploy process. This removed him as a bottleneck and let every developer on the team ship changes to production safely and independently. He also took the initiative to pay down technical debt, for example by removing a redundant external validation library. Together with a strong focus on test coverage and strict accessibility compliance, this resulted in a very robust platform: fewer bugs in production, reliable compliance with legal requirements, and a tidy codebase that is easy for new developers to pick up.
