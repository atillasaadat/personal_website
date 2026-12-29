---
title: "CryoRoute: Globally Optimized Naval Routes in the Arctic Ocean"
description: "A tool I built to plan ship routes through Arctic sea ice using CryoSat-2 satellite data."
date: 2019-02-01
cover: "/media/covers/cryoroute-globally-optimized-naval-routes-in-north-arctic-ocean.webp"
tags: ["Earth Observation", "Optimization", "Research"]
---

CryoRoute is an independent research project I built as an undergraduate. It finds the best route for a ship crossing the Arctic Ocean, given how sea ice thickness (SIT) varies along the way.

<figure class="figure-float">
  <img src="/media/cryoroute-globally-optimized-naval-routes-in-north-arctic-ocean/img00.jpg" alt="Arctic sea ice thickness map derived from CryoSat-2 data, in metres" />
  <figcaption>Sea ice thickness map derived from CryoSat-2 data (CPOM)</figcaption>
</figure>

According to the Canadian Coast Guard, ships in polar waters judge ice thickness locally, from visual inspection, ice charts, and onboard radar, and steer toward lighter ice as they find it. Those local decisions can add up to a poor route overall.

CryoRoute plans the whole route at once. It takes sea ice thickness maps derived from CryoSat-2 data by the [Centre for Polar Observation and Modelling (CPOM)](https://cpom.org.uk/), adds ship positions from the Automatic Identification System (AIS) and ice risk from the Polar Operational Limit Assessment Risk Indexing System (POLARIS), and searches for a route with a modified A\* algorithm. The search minimizes travel time, distance, fuel use, and the risk that ice poses to the ship.

## Conference presentations

I presented CryoRoute at the European Space Agency's Atlantic from Space Workshop (National Oceanography Centre, Southampton, UK) and at the UWillDiscover 2019 Conference (University of Windsor).

![European Space Agency Atlantic from Space Workshop, National Oceanography Centre, Southampton, UK](/media/cryoroute-globally-optimized-naval-routes-in-north-arctic-ocean/img01.jpg)

![European Space Agency Atlantic from Space Workshop, National Oceanography Centre, Southampton, UK](/media/cryoroute-globally-optimized-naval-routes-in-north-arctic-ocean/img02.jpg)

![UWillDiscover 2019 Conference, University of Windsor](/media/cryoroute-globally-optimized-naval-routes-in-north-arctic-ocean/img03.jpg)

*Slides from the UWillDiscover 2019 presentation*

<div class="slides"><iframe src="https://docs.google.com/presentation/d/e/2PACX-1vTWRljMfUwV14JFNaiNnmuBS7AXd8sB1GxrgbgQm7NFpNUTeD12HfuABd50Do786A/embed?start=false&loop=false&delayms=3000" title="CryoRoute presentation" frameborder="0" loading="lazy" allowfullscreen></iframe></div>
