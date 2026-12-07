---
title: Hivemind
tagline: Gi en flåte anleggsmaskiner et mål, og se dem løse det
hobby: true
from: 2026-12
to: 2026-12
size: major
tech: TypeScript, Three.js, Claude API, Zod
cvTech: TypeScript, Three.js, Claude API, Large Language Models (LLM), Zod, Web Workers, Vite, Vitest, Playwright, GitHub Actions, GitHub Pages, Claude Code
cover: covers/hivemind.jpg
coverAlt: Anleggsmaskiner i steinbruddet i Hivemind
---

## Prosjekt

[Hivemind](https://hivemind.lindstol.dev) er en simulering av et steinbrudd der dumpere, hjullastere, en gravemaskin og en drone samarbeider på egen hånd. Du skriver hva du vil ha gjort med vanlige ord, og flåten finner ut av resten.

Så kan du gjøre det vanskelig for dem: slippe løs et steinras, ødelegge en maskin, kutte radioen eller sende folk inn i området. Alt kan spoles tilbake og deles med en lenke. Kildekoden ligger åpent på [GitHub](https://github.com/amundlindstol/hivemind).

## Rolle: Eneste utvikler

Jeg har laget prosjektet sammen med Claude, for å utforske hvor en språkmodell bør bestemme og hvor den ikke bør det. Modellen oversetter målet til en plan med oppgaver, som valideres før den brukes. Vanlig, forutsigbar kode fordeler oppgavene, finner veien og løser opp i køer, og et eget sikkerhetslag kan alltid overstyre. Når systemet er usikkert, spør det et menneske.

Alle svar fra modellen lagres, så en kjøring kan spilles av helt likt etterpå. Alt kjører i nettleseren uten server, og det virker også uten en API-nøkkel.
