---
title: Battly
customer: Hafslund Eco
---

## Customer

Hafslund Eco is an integrated energy and infrastructure group owned 100 percent by the Municipality of Oslo. The company is involved in Power Production, Network Operations, and New Energy, leveraging the expertise within the companies to create new growth opportunities.

## Project

Hafslund had a desire to expand its customer sector by offering a new product within electricity. The product consists of the option to purchase one or more powerful batteries that can be stored, for example, in the basement. Once the battery is installed, it will be charged or discharged based on fluctuations in electricity prices and the building's power consumption. The solution is intended to ensure a lower electricity price and peak power so that over time one will benefit from having used the solution. In addition, the battery can function as an "emergency power generator" and contribute to a more stable power grid.

The battery should be able to be monitored and controlled through a web app. The dashboard would display information such as current electricity price and kW on the battery and power meter, including an animated svg. There should also be a graph with history and prediction of kW in the battery and power meter, savings in NOK, navigation, and filters. The project was an MVP and would have an admin interface to change the battery's thresholds for charging and discharging before it could potentially be made available to all users with access.

## Role: Frontend Developer

Amund developed the solution in React using the Material UI component library. He used Redux Toolkit with thunks for state and API calls, React Router for navigation, Highcharts for interactive graphs with history and predictions, and dayjs for time periods and time zones. Battery status was shown with custom animated SVG icons. Build and deployment ran through Azure Pipelines to Azure. Amund had free rein when it came to the choice of languages and tools, but he chose a reliable stack to be able to hand over the MVP without causing issues for further development.

As the sole front-end developer on the project, Amund had a great responsibility to ensure that the user interface was delivered as agreed and within the estimated time. He was also very meticulous about keeping the code uncomplicated and tidy so that the next developer would have a smooth transition without the need for overlap and code review.
