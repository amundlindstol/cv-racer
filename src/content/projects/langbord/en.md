---
title: Langbord
tagline: A website for the wedding, without me having to build it
---

## Project

When my friends get married, they need a website. Instead of building a new one by hand every time, I made [langbord.no](https://langbord.no/en), where they can make it themselves.

You put the page together from ready-made blocks, choose colours and your own domain, and share the link. Guests reply to the invitation and share photos without an app, account or password. The hosts get a guest list, e-mail to all the guests, Save the Date cards and separate access for the toastmaster. It is free to try, with a one-time payment when the page is published.

## Role: Sole developer

I made everything from design and payment to operations, with less help from AI than in the newer hobby projects.

The content lives in Enonic XP, used as a headless CMS, and the websites are built in Next.js with data over GraphQL. Each customer gets their own project in Enonic, kept apart from the others. It is created automatically, so a new site takes no work from me. Payment goes through Stripe.

The system runs in Docker on my own server at home, behind a Cloudflare tunnel, and is built in GitHub Actions.
