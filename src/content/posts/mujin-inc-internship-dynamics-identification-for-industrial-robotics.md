---
title: "Mujin Inc. Internship - Dynamics Identification for Industrial Robotics"
description: "Dynamics identification for industrial robotics: robotics systems engineering internship at Mujin Inc., Tokyo, Japan."
date: 2018-05-05
cover: "/media/covers/mujin-inc-internship-dynamics-identification-for-industrial-robotics.webp"
tags: ["Robotics", "Dynamics", "Internship"]
---

> **This work led to two granted patents**, on which I am the lead inventor, filed with co-inventor Kei Usui and assigned to Mujin Inc.:
> 1. *Method and Computing System for Estimating Parameter for Robot Operation*: [US 12,076,866 B2](https://patents.google.com/patent/US12076866B2/en) (and [US 11,691,285 B2](https://patents.google.com/patent/US11691285B2/en)), [JP 7,098,124 B2](https://patents.google.com/patent/JP7098124B2/en)
> 2. *Method and Computing System for Determining a Value of an Error Parameter Indicative of Quality of Robot Calibration*: [US 12,485,539 B2](https://patents.google.com/patent/US12485539B2/en) (and [US 11,717,966 B2](https://patents.google.com/patent/US11717966B2/en)), [JP 7,076,756 B2](https://patents.google.com/patent/JP7076756B2/en)

At [Mujin Inc.](https://mujin-corp.com/) in Tokyo, Japan, I had the privilege to intern and contribute to groundbreaking robotic technology. I spearheaded the development of a robot dynamics identification feature for the Mujin Controller, touted as the "world's first AI-driven intelligent robot controller for motion planning". This enhanced feature refines the robot torque model, thereby optimizing motion planning.

<figure class="figure-single">
  <img src="/media/mujin-inc-internship-dynamics-identification-for-industrial-robotics/img00.jpg" alt="Friction test results with friction coefficient estimates" loading="lazy" />
  <figcaption>Friction Test Results with Friction Coefficient Estimates</figcaption>
</figure>

Specifically, it identifies and adjusts coefficients for:

- Motor Friction (both viscous and coulomb)
- Mass & Center of Mass (COM) for Links
- Inertia Tensor

You can see the prowess of this feature in the simulation video provided, which highlights automated inertia pose validation based on real-world experiments.

<video controls autoplay muted playsinline preload="metadata"><source src="/media/mujin-inc-internship-dynamics-identification-for-industrial-robotics/vid00.mp4" type="video/mp4" /></video>

Proudly, this feature transitioned from a conceptual phase to actual production and is now a staple in Mujin controllers, delivered to industry giants like [PALTAC](https://www.paltac.co.jp/), [Askul](https://www.askul.co.jp/), [JD.com](https://corporate.jd.com/), and more.

<video controls autoplay muted playsinline preload="metadata"><source src="/media/mujin-inc-internship-dynamics-identification-for-industrial-robotics/vid01.mp4" type="video/mp4" /></video>

<figure class="figure-single">
  <img src="/media/mujin-inc-internship-dynamics-identification-for-industrial-robotics/img01.jpg" alt="COM visualization developer tool" loading="lazy" />
  <figcaption>COM visualization dev tool, shows Mass × Center of Mass optimization possibilities</figcaption>
</figure>

Further accomplishments during my tenure included:

- Integration of Mujin's advanced robot test trajectory generation.
- Creation of bespoke data analysis, fitting, and optimization tools and algorithms.
- Enhancement of user-centric data visualization tools, tailored specifically for dynamics validation.

Short cameo of me working on dynamics identification feature @ 0:33 :)

<div class="embed"><iframe src="https://www.youtube-nocookie.com/embed/uyeKGPHGW_A?start=33" title="Mujin Inc. robot controller video" loading="lazy" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div>
