---
title: "MIT ARCLab STORM-AI Competition"
description: "A neural network that forecasts upper-atmosphere density for satellites in low Earth orbit. It placed 4th in the MIT competition."
date: 2025-05-30
cover: "/media/covers/mit-storm-ai-challenge.mp4"
tags: ["Machine Learning", "Space Weather", "PyTorch"]
highlight: "4th place: MIT ARCLab STORM-AI Challenge"
---

<video autoplay muted loop playsinline preload="auto" poster="/media/mit-storm-ai-challenge/img00.jpg"><source src="/media/mit-storm-ai-challenge/vid00.mp4" type="video/mp4" /></video>

[Read the paper](https://www.researchgate.net/publication/393786213_Real-Time_Thermospheric_Density_Forecasting_with_a_Metric-Aligned_BiGRU-Attention_Network) (4 pages, full method and ablations) · [Code on GitHub](https://github.com/atillasaadat/stormai-mit-competition) (MIT licensed: data loaders, training scripts, pretrained weights)

## The problem

As of May 2025, about [11,700 active satellites](https://www.livescience.com/how-many-satellites-orbit-earth) were orbiting Earth, most of them in low Earth orbit (LEO). During a geomagnetic storm, the density of the upper atmosphere there can rise by an order of magnitude. That increases drag and makes it harder to predict where satellites will be, and which ones might collide. The existing models each have a drawback:

- **Physics-based circulation models** (such as TIE-GCM and GITM) capture fine detail but take hours on a supercomputer for one 3-day forecast.
- **Empirical models** (NRLMSISE-00, JB2008) respond in milliseconds but miss the cooling after a storm, and are often off by more than 40% during disturbances.

I wanted a model as fast as the empirical ones that still handles storms well. The MIT ARCLab STORM-AI Challenge asked for exactly that: predict orbit-averaged density every 10 minutes for the next 72 hours. Entries were scored on orbital-density RMSE, with the early hours weighted most heavily, and had a strict runtime limit.

## The model

Each training sample covers 60 days of hourly data (181 features × 1,440 time steps):

- 168 channels from the OMNI2 dataset: solar wind plasma, interplanetary magnetic field, and geomagnetic indices, plus lagged copies at 1, 2, 3, 4, 6, and 12 h and a 3 h rolling mean
- Six Keplerian elements, plus latitude, longitude, and altitude
- Sine and cosine of longitude, day of year, and sidereal time
- A background density ρ₀ for each sequence, used to remove the altitude trend so the network learns relative changes that carry over between satellites

A two-stage scaler (quantile, then standard) maps every feature to N(0, 1), which keeps proton-flux outliers under control.

<figure class="table-center">
<table>
<thead>
<tr><th>Stage</th><th>Layer</th><th>Output</th></tr>
</thead>
<tbody>
<tr><td>Encoder</td><td>3 × BiGRU (h = 384/dir)</td><td>1440 × 768 hidden states</td></tr>
<tr><td>Attention</td><td>Additive attention</td><td>768-D context vector, z</td></tr>
<tr><td>Head</td><td>LayerNorm → GELU → Linear</td><td>432-step log-density residual</td></tr>
</tbody>
</table>
</figure>

The attention layer learned to focus on the few storm-time hours that cause most of the drag error, so the network did not need to be deep.

The training loss is a time-weighted MSE with the same exponential weights as the competition score, so 95% of the gradient comes from the first 19 hours or so of the forecast. Training takes about 4 hours on a single RTX 3090 Ti with AdamW, gradient clipping at 1.0, mixed precision, and early stopping. A forecast takes a few milliseconds, fast enough for collision screening on the ground and possibly for drag compensation onboard.

## Results

I placed **4th of 18 validated participants**, with the highest report score in the competition. The model beat the official transformer baseline.

| Phase 1.1 Public (Medium) | Phase 1.1 Public (Hard) | Public Score | Private Score | Model Score | Normalized Model Score | Report Score (Q) |
| --- | --- | --- | --- | --- | --- | --- |
| 0.6784 | 0.5398 | 0.5675 | 0.1156 | 0.4998 | 0.7094 | 0.807 |

![Certificate of Recognition received from MIT ARCLab](/media/mit-storm-ai-challenge/img02.jpg)

![Final STORM-AI leaderboard, 4th of 18 validated participants](/media/mit-storm-ai-challenge/img01.jpg)

## What I would try next

1. Predict a correction to NRLMSIS 2.1 instead of density directly, to combine the physics with the data.
2. Add calibrated confidence intervals, using a last-layer Laplace approximation and Monte Carlo dropout.
3. Fine-tune the model regularly so it stays accurate through Solar Cycle 25.
