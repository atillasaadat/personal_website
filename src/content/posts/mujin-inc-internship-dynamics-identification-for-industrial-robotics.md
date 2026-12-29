---
title: "Mujin Inc. Internship: Dynamics Identification for Industrial Robotics"
description: "Estimating friction, mass, and inertia for industrial robots, during my internship at Mujin in Tokyo."
date: 2018-05-05
cover: "/media/covers/mujin-inc-internship-dynamics-identification-for-industrial-robotics.webp"
tags: ["Robotics", "Dynamics", "Internship"]
---

> This work led to **two patented inventions**, both granted in the US and Japan and assigned to Mujin Inc. I am the lead inventor, with co-inventor Kei Usui:
> 1. *Method and Computing System for Estimating Parameter for Robot Operation*: [US 12,076,866 B2](https://patents.google.com/patent/US12076866B2/en) (and [US 11,691,285 B2](https://patents.google.com/patent/US11691285B2/en)), [JP 7,098,124 B2](https://patents.google.com/patent/JP7098124B2/en)
> 2. *Method and Computing System for Determining a Value of an Error Parameter Indicative of Quality of Robot Calibration*: [US 12,485,539 B2](https://patents.google.com/patent/US12485539B2/en) (and [US 11,717,966 B2](https://patents.google.com/patent/US11717966B2/en)), [JP 7,076,756 B2](https://patents.google.com/patent/JP7076756B2/en)

At [Mujin Inc.](https://mujin-corp.com/) in Tokyo, I developed the dynamics identification feature for the Mujin Controller, which plans and controls the motion of industrial robots. The feature gives the motion planner an accurate torque model of each robot. In high-acceleration motions, it improved trajectory tracking accuracy by over 85%.

<figure class="figure-single">
  <img src="/media/mujin-inc-internship-dynamics-identification-for-industrial-robotics/img00.jpg" alt="Friction test results with friction coefficient estimates" loading="lazy" />
  <figcaption>Friction test results with friction coefficient estimates</figcaption>
</figure>

It estimates:

- Motor friction (viscous and Coulomb)
- Mass and center of mass (COM) of each link
- Inertia tensor

The video below shows automated validation of the inertia estimates, based on experiments with a real robot.

<video controls autoplay muted playsinline preload="metadata"><source src="/media/mujin-inc-internship-dynamics-identification-for-industrial-robotics/vid00.mp4" type="video/mp4" /></video>

The feature shipped to production and runs on Mujin controllers delivered to customers including [PALTAC](https://www.paltac.co.jp/), [Askul](https://www.askul.co.jp/), [JD.com](https://corporate.jd.com/).

<video controls autoplay muted playsinline preload="metadata"><source src="/media/mujin-inc-internship-dynamics-identification-for-industrial-robotics/vid01.mp4" type="video/mp4" /></video>

<figure class="figure-single">
  <img src="/media/mujin-inc-internship-dynamics-identification-for-industrial-robotics/img01.jpg" alt="COM visualization developer tool" loading="lazy" />
  <figcaption>Developer tool for visualizing the possible mass × center of mass solutions</figcaption>
</figure>

I also:

- Integrated Mujin's test trajectory generation for robots
- Wrote the data analysis, fitting, and optimization tools
- Improved the visualization tools used to validate the dynamics

I make a short cameo at 0:33, working on this feature :)

<div class="embed"><iframe src="https://www.youtube-nocookie.com/embed/uyeKGPHGW_A?start=33" title="Mujin Inc. robot controller video" loading="lazy" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div>
