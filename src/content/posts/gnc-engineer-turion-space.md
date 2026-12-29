---
title: "Spacecraft GNC Engineer @ Turion Space"
description: "GNC for the Droid.001 and Droid.002 satellites, including the software that plans how they photograph other objects in orbit."
date: 2024-09-21
cover: "/media/covers/gnc-engineer-turion-space.mp4"
tags: ["GNC", "Mission Ops", "Satellites"]
highlight: "26,467 on-orbit images captured with the autonomous RSO imaging tool I developed"
highlightHref: "https://www.linkedin.com/posts/on-6122023-we-launched-droid001-today-ugcPost-7433224837478797313-gUjX/"
---

<figure class="figure-float">
  <img src="/media/gnc-engineer-turion-space/img00-1000.jpg" alt="Cleanroom Image with Droid.001" width="1000" height="1333" fetchpriority="high" />
  <figcaption>In the cleanroom during Assembly, Integration, and Test (AIT) of Droid.001</figcaption>
</figure>

I was a GNC engineer at Turion Space from 2022 to 2025. Turion builds satellites that photograph and track other objects in orbit, including debris. I worked on two of them from design through on-orbit operations: **Droid.001**, launched in June 2023 on SpaceX's [Transporter-8](https://www.spacex.com/launches/transporter8), and its larger successor **Droid.002**, launched in March 2025 on [Transporter-13](https://www.spacex.com/launches/transporter13).

## Droid.001

Droid.001 was Turion's first operational satellite. I tested its GNC hardware before launch, then helped commission and operate it in orbit.

For Droid.001, I developed the **Non-Earth Imaging (NEI) Optimizer**, which plans the imaging of a Resident Space Object (RSO), meaning another satellite or a piece of debris, from start to finish. It works out where to point, respects the star tracker and ADCS limits, and accounts for ground station access. It also picks the best moment to take the image, based on how both objects are moving, the lighting, the limits of the imager, and how many pixels the target will fill. The NEI Optimizer flew on both satellites, and across Droid.001 and Droid.002 it has captured 26,467 images over 1,022 successful imaging tasks. It is the subject of my AMOS 2025 paper below.

<div class="li-embeds" style="clear: both">
  <figure class="li-embed">
    <iframe src="https://www.linkedin.com/embed/feed/update/urn:li:ugcPost:7433224837478797313" title="Turion Space Droid.001 launch and mission summary post on LinkedIn" height="620" frameborder="0" allowfullscreen loading="lazy"></iframe>
  </figure>
</div>

*Turion's post on the full Droid.001 mission, from launch to deorbit*

Early in the mission we ran into problems with the vendor-supplied ADCS. We traced them from first principles and corrected them, and the satellite went on to meet its pointing requirement of better than 3 arcmin (0.05 deg).

I also wrote automated astrodynamics and attitude control tools to check and track the GNC hardware in orbit, including the IMU, gyro, and reaction wheels. With pointing working, we used the onboard cameras to photograph the Moon. Droid.001 later imaged other satellites across multiple frames and repeated passes, using the NEI Optimizer.

![The Moon, photographed by Droid.001's onboard camera](/media/gnc-engineer-turion-space/img01.jpg)

![The Moon, photographed by Droid.001's onboard camera](/media/gnc-engineer-turion-space/img03.jpg)

<div class="li-embeds">
  <figure class="li-embed">
    <iframe src="https://www.linkedin.com/embed/feed/update/urn:li:share:7199273852936331266" title="Turion Space post on LinkedIn" height="620" frameborder="0" allowfullscreen loading="lazy"></iframe>
  </figure>
  <figure class="li-embed">
    <iframe src="https://www.linkedin.com/embed/feed/update/urn:li:ugcPost:7205286188507688961" title="Turion Space post on LinkedIn" height="620" frameborder="0" allowfullscreen loading="lazy"></iframe>
  </figure>
</div>

### More Moon images from Droid.001

<div class="li-embeds">
  <figure class="li-embed">
    <iframe src="https://platform.twitter.com/embed/Tweet.html?id=1791035488222183550&theme=dark&dnt=true" title="Turion Space post on X" height="620" frameborder="0" allowfullscreen loading="lazy" scrolling="no"></iframe>
  </figure>
</div>

![](/media/gnc-engineer-turion-space/img05.jpg)

*Simulation of an automated RSO imaging mission, optimized for attitude constraints and image capture time*

![Starfish Space's OTTER PUP (NORAD ID: 56933), photographed by Droid.001 over multiple flybys using the NEI Optimizer](/media/gnc-engineer-turion-space/img06.jpg)

*[Starfish Space's OTTER PUP (NORAD ID: 56933)](https://www.satcat.com/sats/56933), photographed by Droid.001 over multiple flybys using the NEI Optimizer ([LinkedIn post](https://www.linkedin.com/posts/tylerjpierce_i-only-know-how-to-use-microsoft-paint-but-activity-7289152630491168768-_U1s/))*


*[SIMSAT2 (NORAD ID: 26366)](https://www.satcat.com/sats/26366), photographed by Droid.001 using the NEI Optimizer*

<div class="li-embeds">
  <figure class="li-embed">
    <iframe src="https://www.linkedin.com/embed/feed/update/urn:li:share:7245827506698682369" title="Turion Space post on LinkedIn" height="620" frameborder="0" allowfullscreen loading="lazy"></iframe>
  </figure>
</div>

<div class="li-embeds">
  <figure class="li-embed">
    <iframe src="https://www.linkedin.com/embed/feed/update/urn:li:ugcPost:7440068446752743424" title="Turion Space post on LinkedIn" height="620" frameborder="0" allowfullscreen loading="lazy"></iframe>
  </figure>
</div>


*Turion's post on my selection as a 2024 Payload Pioneer*

<div class="li-embeds">
  <figure class="li-embed">
    <iframe src="https://www.linkedin.com/embed/feed/update/urn:li:share:7252350370247540738" title="Turion Space post on LinkedIn" height="620" frameborder="0" allowfullscreen loading="lazy"></iframe>
  </figure>
</div>

## Droid.002

**Droid.002** is a 90 kg spacecraft, nearly three times the mass of Droid.001. It has better imaging, iodine-fueled electric propulsion, and new features for tracking and photographing RSOs. I carried its GNC system through Assembly, Integration, and Test (AIT), launch, and on-orbit commissioning. That included software- and hardware-in-the-loop (SITL/HITL) testing, radiation analysis, and ΔV budgeting for station-keeping and deorbit.

Droid.002 launched on March 15, 2025 from Vandenberg Space Force Base (SLC-4E). In its first year in orbit it completed [5,561 orbits and delivered more than 42,000 frames of RSO imagery](https://x.com/TurionSpace/status/2041193496149987393), using the NEI Optimizer. The video below covers some of that work, from RSO flybys to imaging the Moon.

<video autoplay muted loop playsinline preload="auto"><source src="/media/gnc-engineer-turion-space/vid00.mp4" type="video/mp4" /></video>

*GNC engineering at Turion Space*

## AMOS 2025 paper and poster

I presented this work at the [Advanced Maui Optical and Space Surveillance Technologies (AMOS) Conference 2025](https://amostech.com/), in a paper titled *End-to-End Autonomous Mission Planning and Spacecraft Attitude Optimization for Resident Space Object Imaging*.

The paper describes the NEI Optimizer in full: the coarse and fine simulations, the probability-of-capture calculation, and the attitude optimization under ADCS constraints. We validated it in simulation and in orbit on both satellites, which autonomously captured thousands of RSO images for orbit determination, inspection, and national security uses.

Read the full [paper (PDF)](https://www.researchgate.net/publication/395773467_End-to-End_Autonomous_Mission_Planning_and_Spacecraft_Attitude_Optimization_for_Resident_Space_Object_Imaging) or the [poster (PDF)](https://www.researchgate.net/publication/395773552_End-to-End_Autonomous_Mission_Planning_and_Spacecraft_Attitude_Optimization_for_Resident_Space_Object_Imaging_Motivation_and_Objectives) on ResearchGate. The poster is also shown below; click it to expand and zoom in.

<figure class="figure-single">
  <img src="/media/gnc-engineer-turion-space/img07.jpg" alt="AMOS 2025 poster: End-to-End Autonomous Mission Planning and Spacecraft Attitude Optimization for Resident Space Object Imaging" loading="lazy" />
  <figcaption>AMOS 2025 poster (click to expand)</figcaption>
</figure>

## Turion Space videos

<div class="embed"><iframe src="https://www.youtube-nocookie.com/embed/jA6TNCRmeyM" title="Turion Space video" loading="lazy" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div>

<div class="embed"><iframe src="https://www.youtube-nocookie.com/embed/zQPRsL2FKRM" title="Turion Space video" loading="lazy" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div>

<div class="embed"><iframe src="https://www.youtube-nocookie.com/embed/9FCYnzXmGR8" title="Turion Space video" loading="lazy" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div>

<div class="embed"><iframe src="https://www.youtube-nocookie.com/embed/sN7dJQUerlg" title="Turion Space video" loading="lazy" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div>
