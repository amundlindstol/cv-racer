import { project } from '../types';

export default project({
  slug: 'givy',
  from: '2025-03',
  to: '2025-04',
  // 'major' = on the ring road, 'minor' = hidden further out in the woods.
  size: 'major',
  tech: ['Kotlin', 'Ktor', 'Next.js', 'React', 'TypeScript', 'Azure', 'Terraform', 'GitHub Actions', 'Vipps', 'OAuth 2.0', 'Docker'],
  cover: 'covers/givy.png',
  coverAlt: ``,
  no: {
    title: `Givy`,
    customer: `Givy`,
    customerText: `Givy er en veldedig organisasjon som gjør det mulig for bedrifter, organisasjoner og enkeltpersoner å opprette innsamlingssaker der hvem som helst kan bidra med en donasjon til saken.`,
    projectText: `Prosjektet går ut på å produsere en nettside utenom den eksisterende appen for å kunne bidra med donasjon gjennom Vipps.`,
    roles: [
      { title: `Fullstack-utvikler`, text: `Amund utviklet løsningen med Kotlin med Ktor i backend og NextJS i frontend. Han brukte Terraform for å sette opp infrastruktur i Azure og GitHub Actions for CI/CD.

Amund integrerte mot Vipps for å tillate direkte donasjon til veldedige organisasjoner, og utviklet en nettside for dette. I backend integrerte han også lagring av registrerte donasjoner til Azure SQL DB for å blant annet vise totale donasjoner til sluttbruker.

I tillegg migrerte Amund den eksisterende frontenden fra React til NextJS for å støtte Server Side Rendering (SSR). Dette arbeidet ble hovedsakelig gjort for å legge til OpenGraph headers på server-side for å få bedre SEO ved for eksempel deling av lenker.` },
    ],
  },
  en: {
    title: `Givy`,
    customer: `Givy`,
    customerText: `Givy is a charitable organization that enables businesses, organizations, and individuals to create fundraising campaigns where anyone can contribute with a donation to the cause.`,
    projectText: `The project involves creating a website separate from the existing app to enable donations through Vipps.`,
    roles: [
      { title: `Full-stack developer`, text: `Amund developed the solution using Kotlin with Ktor on the backend and NextJS on the frontend. He used Terraform to set up infrastructure in Azure and GitHub Actions for CI/CD.

Amund integrated with Vipps to allow direct donations to charitable organizations, and developed a website for this purpose. In the backend, he also integrated storage of registered donations to Azure SQL DB to, among other things, display total donations to the end user.

In addition, Amund migrated the existing frontend from React to NextJS to support Server Side Rendering (SSR). This work was primarily done to add OpenGraph headers on the server-side for better SEO, for instance when sharing links.` },
    ],
  },
});
