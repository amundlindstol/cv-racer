---
title: Hivemind
tagline: Give a fleet of site machines a goal and watch them solve it
---

## Project

[Hivemind](https://hivemind.lindstol.dev) is a simulation of a quarry where haul trucks, wheel loaders, an excavator and a drone work together on their own. You write what you want done in plain words, and the fleet works out the rest.

Then you can make it hard for them: set off a rockfall, break a machine, cut the radio or send people into the area. Everything can be rewound and shared with a link. The source code is open on [GitHub](https://github.com/amundlindstol/hivemind).

## Role: Sole developer

I made the project together with Claude, to explore where a language model should decide and where it shouldn't. The model turns the goal into a plan of tasks, which is validated before it is used. Ordinary, predictable code assigns the tasks, finds the way and clears up queues, and a separate safety layer can always overrule. When the system is unsure, it asks a human.

Every answer from the model is stored, so a run can be replayed exactly the same afterwards. Everything runs in the browser without a server, and it also works without an API key.
