---
title: "WinSAT Rocketry Division Data Acquisition Module"
description: "A Raspberry Pi flight data logger I built for the University of Windsor rocketry team."
date: 2019-06-25
cover: "/media/covers/winsat-rocketry-division-data-acquisition-module.webp"
tags: ["Avionics", "Rocketry", "Embedded"]
---

I built this Raspberry Pi Zero data logger for the rocketry division of WinSAT, the University of Windsor's Space & Aeronautics Team.

<figure class="float-right" style="width:225px">
  <img src="/media/winsat-rocketry-division-data-acquisition-module/img00.jpg" alt="WinSAT Rocketry Division data acquisition payload assembled on the launch rail, 2019" />
  <figcaption>WinSAT Rocketry Division 2019</figcaption>
</figure>

The 2019 version used an NXP 9-DOF sensor and a SparkFun Environmental Combo sensor. The [code and flight data are on the WinSAT GitHub](https://github.com/WinSAT/RocketPayload2019).

During flight it recorded:

- Acceleration, rotation rate, and magnetic field (9 DOF)
- Barometric pressure (and altitude), temperature, and humidity
- Total volatile organic compounds and equivalent CO2

After the launch we used the data to analyze the rocket's aerodynamic performance, and combined it with the CAD model to replay the flight in 3D.

The team placed 5th in the 30,000 ft COTS category at IREC 2019.

<div class="media-row" style="--media-cols: 4fr 3fr">
  <figure>
    <img src="/media/winsat-rocketry-division-data-acquisition-module/img01.jpg" alt="Rocket data acquisition payload module" />
    <figcaption>Rocket data acquisition payload</figcaption>
  </figure>
  <figure>
    <video controls preload="metadata" playsinline width="720" height="1280"><source src="/media/winsat-rocketry-division-data-acquisition-module/vid00.mp4" type="video/mp4" /></video>
    <figcaption>Video from launch at IREC 2019</figcaption>
  </figure>
</div>
