---
title: The home server
tagline: My own little cloud, at home
---

## Project

Before the other hobby projects came the server: an Unraid server I set up at home, where everything runs in Docker.

It looks after photos, files, audiobooks, films and game servers. It is also the production environment for [Langbord](https://langbord.no/en).

## Role: The operations department

I do everything myself: setup, networking, updates and troubleshooting when something stops working. Caddy is the reverse proxy in front of the services, Cloudflare handles DNS and the tunnel into Langbord, and Tailscale gives me access when I'm away.

It is a good way to learn operations. When the users live in the same house, downtime is reported quickly.
