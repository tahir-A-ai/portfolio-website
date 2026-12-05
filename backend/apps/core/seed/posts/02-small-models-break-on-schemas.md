---
title: Small models break on schemas before they break on speed
slug: small-models-break-on-schemas-before-speed
research: true
published_at: 2026-10-22T10:00:00+05:00
excerpt: Qwen3 1.7B, 4B and 8B on a CPU and a T4, and why JSON schema complexity decided which one we used.
---
At Samaritan Technologies I worked on a course-generation system that runs entirely on local models. Five LangGraph agents share the work: a **Supervisor**, a **Planner**, a **Writer**, an **Assessment** agent and a **Reviewer** that checks content before it's delivered.

Running everything locally meant the model had to fit modest hardware. So I compared quantized Qwen3 models at three sizes, **1.7B, 4B and 8B** (Ollama's default quantization), on two setups:

- a CPU-only machine,
- a Google Colab **T4 GPU**, with GPU-accelerated and parallel inference.

## What I expected

I expected speed to be the deciding factor: the smallest model would be fast but sloppy, the largest slow but good, and we'd pick a point in between based on how long a course took to generate.

## What actually happened

Speed mattered, but it wasn't what ruled models out. **Schema adherence was the bottleneck.**

Every agent in the pipeline hands structured output to the next one: a course outline, lesson plans, quiz questions. Those hand-offs are JSON documents with nested fields. As the schemas got more complex, the smaller models started to drift: missing fields, wrong types, extra keys, structures that looked right but didn't validate.

A model that's quick but returns invalid JSON one time in five isn't fast in practice, because every failure means a retry or a broken downstream agent.

## What changed because of it

Two practical decisions came out of this:

1. **Model choice followed schema complexity, not just latency.** The question became "which is the smallest model that reliably produces this structure?"
2. **Output validation became part of the pipeline,** not an afterthought. Every agent's output is checked against its schema before the next agent sees it.

## Takeaway

When you evaluate small models for agent pipelines, test them on your real output formats early. Benchmarks of general quality or tokens per second won't tell you whether a model can keep a nested schema intact.

*Draft from my project notes; I'll add the comparison table soon.*
