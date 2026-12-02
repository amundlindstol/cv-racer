import { project } from '../types';

export default project({
  slug: 'battly',
  from: '2022-07',
  to: '2022-08',
  // 'major' = on the ring road, 'minor' = hidden further out in the woods.
  size: 'major',
  tech: ['React', 'TypeScript', 'Redux', 'Material UI', 'Highcharts', 'Tailwind CSS', 'Azure DevOps', 'Jest'],
  cover: undefined,
  coverAlt: `alt`,
  no: {
    title: `Battly`,
    customer: `Hafslund Eco`,
    customerText: `Hafslund Eco er et integrert energi- og infrastrukturkonsern eid 100 prosent av Oslo kommune. Selskapet driver både med Kraftproduksjon, Nettvirksomhet og Ny energi hvor man utnytter kompetansen i selskapene for å skape nye vekstmuligheter.`,
    projectText: `Hafslund hadde et ønske om å utvide sin kundesektor ved å tilby et nytt produkt innen strøm. Produktet består av muligheten til å kjøpe ett eller flere kraftige batterier man for eksempel kan oppbevare i kjelleren. Når batteriet blir installert vil batteriet lades eller tappes basert på svingninger i strømprisen og byggets strømforbruk. Løsningen skal sørge for en lavere strømpris og toppeffekt slik at man over lengre tid vil tjene på å ha benyttet løsningen. I tillegg vil batteriet kunne fungere som et "nødaggregat" og bidra til et mer stabilt strømnett.

Batteriet skulle kunne monitoreres og styres gjennom en webapp. Dashbordet skulle vise info som nåværende strømpris og kW på batteri og strømmåler med blant annet animert svg. Det skulle også lages en graf med historikk og prediksjon på kW i batteri og strømmåler, besparelse i kr, navigasjon og filtreringer. Prosjektet var en MVP og skulle ha et admin interface for å endre på batteriets terskler for lading og utlading før det eventuelt skulle tilgjengeliggjøres for alle brukere med tilgang.`,
    roles: [
      { title: `Frontend-utvikler`, text: `Amund utviklet løsningen i React med komponentbiblioteket Material UI. Han benyttet Redux for håndtering av states og Highcharts for visning og interaksjon med grafer. For CI/CD benyttet han Azure. Amund hadde frie tøyler når det kom til bruk av språk og verktøy, men valgte en trygg stack for å kunne overlevere MVPen uten å skape problemer for videre utvikling.

Som eneste front-end utvikler på prosjektet hadde Amund et stort ansvar for å sørge for at brukergrensesnittet ble levert som avtalt og innenfor estimert tid. Han var også veldig nøye med å holde koden ukomplisert og ryddig slik at neste utvikler ville få en smidig overgang uten behov for overlapp og gjennomgang av kode.` },
    ],
  },
  en: {
    title: `Battly`,
    customer: `Hafslund Eco`,
    customerText: `Hafslund Eco is an integrated energy and infrastructure group owned 100 percent by the Municipality of Oslo. The company is involved in Power Production, Network Operations, and New Energy, leveraging the expertise within the companies to create new growth opportunities.`,
    projectText: `Hafslund had a desire to expand its customer sector by offering a new product within electricity. The product consists of the option to purchase one or more powerful batteries that can be stored, for example, in the basement. Once the battery is installed, it will be charged or discharged based on fluctuations in electricity prices and the building's power consumption. The solution is intended to ensure a lower electricity price and peak power so that over time one will benefit from having used the solution. In addition, the battery can function as an "emergency power generator" and contribute to a more stable power grid.

The battery should be able to be monitored and controlled through a web app. The dashboard would display information such as current electricity price and kW on the battery and power meter, including an animated svg. There should also be a graph with history and prediction of kW in the battery and power meter, savings in NOK, navigation, and filters. The project was an MVP and would have an admin interface to change the battery's thresholds for charging and discharging before it could potentially be made available to all users with access.`,
    roles: [
      { title: `Frontend Developer`, text: `Amund developed the solution in React using the Material UI component library. He used Redux for state management and Highcharts for displaying and interacting with graphs. For CI/CD, he utilized Azure. Amund had free rein when it came to the choice of languages and tools, but he chose a reliable stack to be able to hand over the MVP without causing issues for further development.

As the sole front-end developer on the project, Amund had a great responsibility to ensure that the user interface was delivered as agreed and within the estimated time. He was also very meticulous about keeping the code uncomplicated and tidy so that the next developer would have a smooth transition without the need for overlap and code review.` },
    ],
  },
});
