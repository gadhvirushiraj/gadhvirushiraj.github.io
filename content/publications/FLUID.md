---
abstract: Autonomous Surface Vehicles on long duration missions operate under strict energy
  budgets and rarely have an accurate map of the currents around them, which
  undermines traditional path-planning methods. We present FLUID, a learning-based
  approach for energy-efficient navigation in vortical flow fields that rides the
  current instead of fighting it, sensing the flow only at the vehicle's own position.
  Gaussian process regression turns recent onboard readings into a local flow map with
  uncertainty, and a policy trained with Soft Actor Critic entirely in simulation uses
  it to choose thrust while paying for the energy it spends. Across three vortex
  flows, FLUID uses 22 to 49 percent less energy on average than PID, A* and
  energy-time planning baselines, in exchange for longer travel times than A*. Without
  any retraining, it generalizes to double gyre, quad gyre and real NOAA ocean current
  fields with success rates of 91.5 to 100 percent.
arxiv: https://arxiv.org/abs/2512.06912
authors: Rushiraj Gadhvi, Sandeep Manjanna
date: 2026-01-01 00:00:00+00:00
image: /images/projects/fluid_img.webp
preview_image: /images/paper-previews/2512.06912.webp
status: AAMAS'27 Findings
title: 'FLUID: Flow-aware Learning for Intelligent Navigation in Dynamic Fluids'
---