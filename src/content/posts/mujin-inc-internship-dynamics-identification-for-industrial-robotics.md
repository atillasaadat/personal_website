---
title: "Mujin Inc. Internship: Dynamics Identification for Industrial Robotics"
description: "Estimating friction, center of mass, and inertia for industrial robots, during my internships at Mujin in Tokyo."
date: 2018-05-05
updated: 2026-12-31
cover: "/media/covers/mujin-inc-internship-dynamics-identification-for-industrial-robotics.webp"
tags: ["Robotics", "Dynamics", "Internship"]
---

> This work led to **two patented inventions**, with nine patents granted across the US, Japan, and China, all assigned to Mujin Inc. I am the first-named inventor (listed as Atilla Saadat Dehghan), with co-inventor Kei Usui:
> 1. *Method and Computing System for Estimating Parameter for Robot Operation*: [US 11,691,285 B2](https://patents.google.com/patent/US11691285B2/en), [US 12,076,866 B2](https://patents.google.com/patent/US12076866B2/en), [JP 7,098,124 B2](https://patents.google.com/patent/JP7098124B2/en), [CN 113771039 B](https://patents.google.com/patent/CN113771039B/en)
> 2. *Method and Computing System for Determining a Value of an Error Parameter Indicative of Quality of Robot Calibration*: [US 11,717,966 B2](https://patents.google.com/patent/US11717966B2/en), [US 12,485,539 B2](https://patents.google.com/patent/US12485539B2/en), [JP 7,076,756 B2](https://patents.google.com/patent/JP7076756B2/en), [JP 7,723,925 B2](https://patents.google.com/patent/JP7723925B2/en), [CN 113821006 B](https://patents.google.com/patent/CN113821006B/en)

Over two internships at [Mujin Inc.](https://mujin-corp.com/) in Tokyo (2017 to 2018, and 2019 to 2020), I developed the dynamics identification feature for the Mujin Controller, which plans and controls the motion of industrial robots. The feature gives the motion planner an accurate torque model of each robot, because the real values drift from the manufacturer's with tolerances, wear, and temperature. In high-acceleration motions, it improved trajectory tracking accuracy by over 85%.

For each joint, it estimates:

- Friction (viscous and Coulomb)
- Center of mass (COM) of the link, from its mass × distance to the joint
- Moment of inertia about the joint

## How it works

The robot moves one joint at a time. That needs less space around the robot, and it keeps vibration from other joints out of the data. Joint torque comes from the motor current, so no torque sensor is needed. A least-squares fit then splits that torque into its parts:

```
torque =
inertia    I * acceleration
gravity  + m * g * r * sin(angle + a)
Coulomb  + s * sign(speed)
viscous  + b * speed
```

Each joint can run two different motions. One reaches the joint's maximum speed, since viscous friction shows up best over a wide range of speeds. The other stays slow to limit vibration, which gives a cleaner COM estimate.

The COM estimates start at the gripper and work back to the base, so the weight of the links already measured can be removed from each new estimate. The software also flags a joint whose axis is too close to vertical, because gravity then has too little effect on the torque to measure.

The video below shows a friction test on one joint, run from the Mujin Controller's interface.

<video controls autoplay muted playsinline preload="metadata"><source src="/media/mujin-inc-internship-dynamics-identification-for-industrial-robotics/vid00.mp4" type="video/mp4" /></video>

<figure class="figure-single">
  <img src="/media/mujin-inc-internship-dynamics-identification-for-industrial-robotics/img00.jpg" alt="Friction test results: the slope of the fitted line is the viscous friction, and its intercept is the Coulomb friction" loading="lazy" />
  <figcaption>Friction test results: the slope of the fitted line is the viscous friction, and its intercept is the Coulomb friction</figcaption>
</figure>

<figure class="figure-single">
  <img src="/media/mujin-inc-internship-dynamics-identification-for-industrial-robotics/img01.jpg" alt="COM visualization developer tool" loading="lazy" />
  <figcaption>Developer tool for visualizing the possible mass × center of mass solutions</figcaption>
</figure>

## Checking the calibration

The second patent covers how the system checks its own results. It fits the model on part of the recorded data, predicts the torque for the rest, and compares the prediction with the measurement. Random sensor noise averages out over a short sliding window, but a collision or a poor model leaves a lasting error. If the largest windowed error passes a threshold, the calibration is flagged and can be run again. This raised confidence in the torque coefficient estimates by over 70%.

<video controls autoplay muted playsinline preload="metadata"><source src="/media/mujin-inc-internship-dynamics-identification-for-industrial-robotics/vid01.mp4" type="video/mp4" /></video>

*Robot arm motion in simulation*

## In production

The feature shipped to production and runs on Mujin controllers delivered to customers including [PALTAC](https://www.paltac.co.jp/), [Askul](https://www.askul.co.jp/), and [JD.com](https://corporate.jd.com/).

I also:

- Integrated Mujin's test trajectory generation for robots
- Wrote the data analysis, fitting, and optimization tools
- Improved the visualization tools used to validate the dynamics

I make a short cameo at 0:33, working on this feature :)

<div class="embed"><iframe src="https://www.youtube-nocookie.com/embed/uyeKGPHGW_A?start=33" title="Mujin Inc. robot controller video" loading="lazy" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div>
