/**
 * Content for the /research page. Edit the words here; the layout lives in app/research.
 * Everything below is drawn from the academic CV. Rewrite the questions and goal in your own voice.
 */

import type { ProjectIllustration } from "./types";

export const research = {
  title: "Making AI agents smaller, cheaper and easier to trust",
  lead: "I study how AI agents behave under real constraints: small models on modest hardware, several agents working together, and benchmarks that tell us honestly what an agent can do.",
  goal: "I'm looking for an MS position in computer science or AI, with the aim of continuing to a PhD, in a lab working on efficient inference, multi-agent systems or agent evaluation.",
  /** Optional profile links. Leave empty to hide. */
  googleScholarUrl: "",
  orcidUrl: "",
};

export type Interest = { area: string; question: string };

export const interests: Interest[] = [
  {
    area: "Efficient inference",
    question:
      "As a model gets smaller, which parts of an agent break first, and can simpler schemas, constrained decoding or better task decomposition keep small models useful on modest hardware?",
  },
  {
    area: "Multi-agent systems",
    question:
      "When do several specialised agents beat a single capable one, and when do they only add cost, latency and new ways to fail?",
  },
  {
    area: "Agent evaluation",
    question:
      "How do we build benchmarks that are hard for the right reasons, with calibrated difficulty, sound grading and no shortcuts an agent can exploit?",
  },
];

export type ResearchProject = {
  title: string;
  context: string;
  illustration: ProjectIllustration;
  question: string;
  method: string;
  finding: string;
};

export const researchProjects: ResearchProject[] = [
  {
    title: "Long-horizon benchmarks for frontier AI agents",
    context: "Samaritan Technologies",
    illustration: "grid",
    question: "How do you design ML engineering tasks that separate strong agents from weak ones, without being trivially easy or impossibly long?",
    method:
      "Built tasks in isolated Docker environments with fault injection and automated grading, validated each one with reference solutions and adversarial negative controls, then calibrated difficulty on frontier-agent runs.",
    finding:
      "A useful target is a 1-in-4 to 2-in-4 pass rate at 100 to 150 steps; tasks outside that range were treated as too easy or too hard and reworked.",
  },
  {
    title: "Small local models in a multi-agent pipeline",
    context: "Samaritan Technologies",
    illustration: "graph",
    question: "Can quantised Qwen3 models (1.7B, 4B, 8B) run a five-agent course-generation workflow on a CPU or a single T4 GPU?",
    method:
      "Designed a LangGraph workflow (supervisor, planner, writer, assessment and reviewer agents) and compared model sizes and hardware with GPU-accelerated, parallel inference.",
    finding:
      "Schema adherence, not speed, was the main bottleneck: smaller models degraded on complex JSON schemas, which shaped model choice and output validation.",
  },
  {
    title: "Cutting an agent's context without losing accuracy",
    context: "Personal project",
    illustration: "route",
    question: "Does a code-writing agent framework justify its token cost for multi-step customer-support tasks?",
    method:
      "Measured a smolagents CodeAgent baseline on Llama-3 70B, then replaced it with a plain tool-calling agent and checked behaviour across 6 canonical scenarios and a 42-case edge matrix.",
    finding: "Prompts shrank by about 80% (15,196 tokens to roughly 1,200 to 2,500) and latency fell to 1.8 to 2.8 seconds.",
  },
];
