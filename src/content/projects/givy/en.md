---
title: Givy
customer: Givy
---

## Customer

Givy is a charitable organization that enables businesses, organizations, and individuals to create fundraising campaigns where anyone can contribute with a donation to the cause.

## Project

Givy already had an app. The project was to build a website next to it, so that anyone can open a fundraising campaign from a shared link or QR code and donate directly with Vipps, without installing the app.

## Role: Full-stack developer

Amund built the solution from backend to infrastructure. The backend is written in Kotlin with Ktor and uses Exposed against an Azure SQL database. The frontend is written in React and TypeScript with Tailwind CSS and shadcn/ui.

Amund integrated with the Vipps ePayment API for donations, covering the whole flow from payment request to callback and capture, including aborted payments. Donations are stored in the database, so the website can show how much each campaign and organization has raised. He also added error messages with error IDs for easier troubleshooting, input validation, and cache headers to take load off the backend.

To get good previews when links are shared on social media, Amund migrated the frontend from a plain React app to Next.js with Server Side Rendering (SSR), so OpenGraph and SEO metadata is generated on the server for each campaign.

All infrastructure is set up with Terraform in Azure: Container Apps for the backend, Static Web Apps for the frontend, Azure Front Door with a custom domain, Container Registry, Key Vault and Log Analytics. Build and deployment run in GitHub Actions with federated identity against Azure.
