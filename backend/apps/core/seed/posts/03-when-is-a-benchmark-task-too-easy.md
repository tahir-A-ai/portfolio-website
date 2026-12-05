---
title: When is a benchmark task too easy?
slug: when-is-a-benchmark-task-too-easy
research: true
published_at: 2026-09-30T10:00:00+05:00
excerpt: Calibrating long-horizon ML engineering tasks against real frontier-agent runs: pass rates, step counts and negative controls.
---
Part of my work at Samaritan Technologies is designing tasks for evaluating frontier AI agents on real machine-learning engineering work. Each task runs in an isolated Docker environment, often with faults injected on purpose, and is graded automatically.

Writing a task is the easy part. Knowing whether it's a *good* task is harder.

## A task can fail in two directions

A useful benchmark task sits in a narrow band:

- **Too easy**, and it tells you nothing. Every capable agent passes, so the task can't separate them.
- **Too hard or too long**, and it tells you nothing either. Agents fail for reasons that have little to do with the skill you meant to measure, or they run out of steps before they get anywhere.

So instead of guessing, we calibrated difficulty on real runs.

## Calibrating on real trajectories

Each task was run several times with Claude Opus 5.5, and we looked at two numbers:

1. **Pass rate.** We targeted a pass rate of **1 or 2 runs out of 4**. A task the agent passes every time is too easy; one it never passes is either too hard or broken.
2. **Steps.** We aimed for an average of **100 to 150 steps** per run. Much shorter usually meant the task was trivial; much longer meant it was dragging on rather than testing judgment.

Tasks outside those bands were reworked or dropped.

## Making sure the grader is honest

Calibration only works if the grading is sound, so every task was validated two ways:

- **A reference solution** that must pass. If the known-good answer fails, the grader is wrong.
- **Adversarial negative controls** that must fail. These are plausible-looking but incorrect solutions, including shortcuts an agent might take. If one of them passes, the grader is too lenient.

That second check matters most. An agent that passes by gaming a weak grader looks exactly like an agent that solved the problem, unless you've already tried to game it yourself.

## Takeaway

A benchmark task is a measuring instrument, and instruments need calibrating. A target pass rate, a sensible step budget, a reference solution and a set of negative controls turn "this feels like a good task" into something you can defend.

*Draft from my project notes.*
