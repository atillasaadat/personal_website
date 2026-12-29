---
title: "M.A.Sc. Thesis, Ch. 4: Automated Solar Power Generation Analysis"
description: "Automated spacecraft solar power generation analysis for NASA Marshall Space Flight Center's StarBurst spacecraft."
date: 2022-11-12
cover: "/media/covers/masc-thesis-ch-4-automated-solar-power-generation-analysis.webp"
tags: ["M.A.Sc. Thesis", "Power Systems", "STK"]
highlight: "Conducted for NASA Marshall Space Flight Center's StarBurst spacecraft"
---

I built a tool in Python and STK that calculates how much solar power a spacecraft generates, down to the individual cell, including the shadows its own deployed panels cast. I used it to analyze NASA's [StarBurst mission](https://sflmissions.com/starburst/) across more than 135 attitude and orbit cases.

This is one chapter of my thesis, [Design and Test Optimizations for Spacecraft Attitude Determination and Control Subsystems](https://tspace.library.utoronto.ca/handle/1807/125667).

## Chapter summary

In this chapter, a methodology for automating the power generation analysis of a spacecraft using a model-based approach is discussed. Prior existing power generation analysis tools were examined, resulting in the need to develop a novel method to account for the self-shadowing effects of deployable structures. Automation software was subsequently created for the use of detailed cell-level power generation analysis for the [NASA StarBurst mission](https://sflmissions.com/starburst/). The STK and Python software environment was established, which includes orbital/attitude simulations and 3D model generation. The STK Solar Panel Tool was cross-validated using the simplified CAD model of StarBurst, indicating accurate cell illumination areas generated from STK. A novel string thresholding algorithm was also designed to toggle off specific strings from contributing to the overall spacecraft power generation. This thresholding algorithm is based on the electrical properties of photovoltaic cells attached in series-parallel combinations, and the resulting shadowing effects it has on generated string power. The combined analysis for multiple orbital cases is then demonstrated for the StarBurst mission. The results of this case study have proven the effectiveness of the automated power generation analysis methodology. More appropriately, this provides ADCS and systems engineers the confidence to select numerous attitudes and orbital cases for the study of various spacecraft operational modes and mission design possibilities.

NASA has [more about StarBurst](https://science.nasa.gov/mission/starburst/) on its science site.

![](/media/masc-thesis-ch-4-automated-solar-power-generation-analysis/img00.jpg)

<video controls autoplay muted loop playsinline preload="auto"><source src="/media/masc-thesis-ch-4-automated-solar-power-generation-analysis/vid00.mp4" type="video/mp4" /></video>

![](/media/masc-thesis-ch-4-automated-solar-power-generation-analysis/img01.jpg)

![](/media/masc-thesis-ch-4-automated-solar-power-generation-analysis/img01.jpg)

![](/media/masc-thesis-ch-4-automated-solar-power-generation-analysis/img03.jpg)

![](/media/masc-thesis-ch-4-automated-solar-power-generation-analysis/img03.jpg)

![](/media/masc-thesis-ch-4-automated-solar-power-generation-analysis/img05.jpg)

![](/media/masc-thesis-ch-4-automated-solar-power-generation-analysis/img05.jpg)

![](/media/masc-thesis-ch-4-automated-solar-power-generation-analysis/img07.jpg)

![](/media/masc-thesis-ch-4-automated-solar-power-generation-analysis/img07.jpg)

![](/media/masc-thesis-ch-4-automated-solar-power-generation-analysis/img09.jpg)

![](/media/masc-thesis-ch-4-automated-solar-power-generation-analysis/img09.jpg)

![](/media/masc-thesis-ch-4-automated-solar-power-generation-analysis/img11.jpg)

![](/media/masc-thesis-ch-4-automated-solar-power-generation-analysis/img11.jpg)

![](/media/masc-thesis-ch-4-automated-solar-power-generation-analysis/img13.jpg)

![](/media/masc-thesis-ch-4-automated-solar-power-generation-analysis/img13.jpg)

![](/media/masc-thesis-ch-4-automated-solar-power-generation-analysis/img15.jpg)

![](/media/masc-thesis-ch-4-automated-solar-power-generation-analysis/img15.jpg)
