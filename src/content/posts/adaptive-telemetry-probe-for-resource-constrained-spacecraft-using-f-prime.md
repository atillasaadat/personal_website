---
title: "An Adaptive Telemetry Probe for Resource-Constrained Spacecraft Using F Prime"
description: "Flight software that lets a small satellite decide which telemetry to record and downlink, built on NASA JPL's F Prime for the GPDM CubeSat."
date: 2026-06-15
cover: "/media/adaptive-fprime-probe/gpdm.jpg"
tags: ["Flight Software", "F Prime", "Telemetry"]
highlight: "Accepted · AIAA SciTech 2027 · Session SATS-06, Jan 13, 2027"
---

![GPDM 6U CubeSat flight hardware with deployed solar arrays. Image: NASA / Georgia Tech Space Systems Design Laboratory.](/media/adaptive-fprime-probe/gpdm.jpg)

> **Accepted to the AIAA SciTech Forum 2027** (Orlando, FL), with co-authors V. Bhosale, K. Bhardwaj, and A. Gavrilovska. I will present it in session SATS-06, Small Satellite Software, Autonomy, and Operations, on January 13, 2027, 1:00 to 3:00 PM Eastern. This page is a short overview, and I will expand it once the paper is published.

## The problem

Small spacecraft carry increasingly capable payloads on the same small power, downlink, and compute budgets. Operators want detailed, high-rate telemetry, but the radio, storage, and processor cannot record and downlink everything all the time. The usual answer is a fixed telemetry schedule, tuned by hand. It sends more than anyone needs on a quiet day, and too little when something goes wrong.

## The approach

We are building a telemetry probe that runs onboard and decides what to sample, how often, and in how much detail, based on what the spacecraft is doing and how much power, storage, and downlink it has left. It backs off during quiet operations and increases resolution around events of interest.

The probe is built on [F Prime (F´)](https://github.com/nasa/fprime), NASA JPL's open-source flight software framework, which is used on many CubeSats and small spacecraft. Because it is made of F Prime components, it has standard command, telemetry, and parameter interfaces and can be reused on other F Prime missions.

## Target mission: GPDM

We are evaluating the probe against the **Green Propellant Dual Mode (GPDM)** mission, a NASA Marshall Space Flight Center technology demonstration built at the Georgia Tech Space Systems Design Laboratory. GPDM is a 6U CubeSat that uses one green propellant (ASCENT / AF-M315E) for both a chemical thruster and electrospray thrusters, to raise and lower its orbit in low Earth orbit. It is a good test case because the moments that need the most data are short maneuvers separated by long quiet periods.

## Why it matters

On a spacecraft with little power or bandwidth, this means better data on the events that matter without paying for it the rest of the time. It is also a step toward spacecraft that detect faults and capture events on their own.
