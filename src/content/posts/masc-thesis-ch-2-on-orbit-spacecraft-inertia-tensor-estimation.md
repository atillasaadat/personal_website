---
title: "M.A.Sc. Thesis, Ch. 2: On-orbit Spacecraft Inertia Tensor Estimation"
description: "Estimating spacecraft inertia tensors on-orbit from attitude telemetry."
date: 2022-11-12
cover: "/media/covers/masc-thesis-ch-2-on-orbit-spacecraft-inertia-tensor-estimation.mp4"
tags: ["ADCS", "M.A.Sc. Thesis", "Estimation"]
highlight: "Selected by the Canadian Space Agency as a Canadian Delegate to IAC 2022"
highlightHref: "https://www.asc-csa.gc.ca/eng/"
---

I developed a way to estimate a spacecraft's inertia tensor in orbit, using its own attitude data from a 50-minute maneuver. In simulation, the estimates reduced attitude control error in every case tested, but they did not recover the true inertia tensor accurately enough or reliably reduce feed-forward torque error.

This is one chapter of my thesis, [Design and Test Optimizations for Spacecraft Attitude Determination and Control Subsystems](https://tspace.library.utoronto.ca/handle/1807/125667).

## Chapter summary

In this chapter, a data-driven approach for estimating the on-orbit inertia tensor of a spacecraft is presented. The methodology aims to compensate for inertia tensor errors introduced by CAD-based inertia calculations. To test and validate the estimation procedure, a [Space Flight Laboratory (SFL)](https://sflmissions.com) proprietary ADCS simulation environment was introduced. The spacecraft dynamics were stated and reconstructed distinctly for constrained least-squares optimization. An attitude maneuver was established to independently excite specific inertia terms. A method for filtering noisy sensor data was designed and utilized for multiple simulation cases. The results of the developed inertia estimation method yielded an insufficient improvement in accuracy when compared to the ground truth inertia tensor of the spacecraft. Various metrics for alternative measures of inertia tensor estimate performance were also introduced. With the 50-minute attitude maneuver, the algorithm can produce an inertia tensor that improves the attitude control error in all the induced error cases. However, the method failed to confidently produce estimates that also reduced the feed-forward torque error of the spacecraft. This demonstrates the initial potential of performing on-orbit spacecraft inertia tensor estimation with the intent of reducing attitude control error when compared to utilizing CAD-based inertia tensors, or when the satellite model is considered a black box.

<video controls autoplay muted loop playsinline preload="auto"><source src="/media/masc-thesis-ch-2-on-orbit-spacecraft-inertia-tensor-estimation/vid00.mp4" type="video/mp4" /></video>

I wrote a [research paper](https://www.researchgate.net/publication/365595291_On-orbit_Spacecraft_Inertia_Tensor_Estimation) from this chapter for the [IAC student competition](https://iafastro.directory/iac/paper/id/73225/summary/). The [Canadian Space Agency](https://www.asc-csa.gc.ca/) chose it as **one of two papers in Canada** and sent me to the conference as a Canadian delegate.

![With Lisa Campbell, President of the Canadian Space Agency](/media/masc-thesis-ch-2-on-orbit-spacecraft-inertia-tensor-estimation/img00.jpg)

![](/media/masc-thesis-ch-2-on-orbit-spacecraft-inertia-tensor-estimation/img00.jpg)

![](/media/masc-thesis-ch-2-on-orbit-spacecraft-inertia-tensor-estimation/img02.jpg)

![](/media/masc-thesis-ch-2-on-orbit-spacecraft-inertia-tensor-estimation/img02.jpg)

![](/media/masc-thesis-ch-2-on-orbit-spacecraft-inertia-tensor-estimation/img04.jpg)

![](/media/masc-thesis-ch-2-on-orbit-spacecraft-inertia-tensor-estimation/img04.jpg)

![](/media/masc-thesis-ch-2-on-orbit-spacecraft-inertia-tensor-estimation/img06.jpg)

![](/media/masc-thesis-ch-2-on-orbit-spacecraft-inertia-tensor-estimation/img06.jpg)
