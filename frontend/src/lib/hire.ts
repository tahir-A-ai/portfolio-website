/**
 * Content for the /hire page. Edit the words here; the layout lives in app/hire.
 * Case studies use only personal projects, so nothing depends on an employer's permission.
 */

import type { ProjectIllustration } from "./types";

export const hire = {
  title: "Hire me for your next project",
  lead: "I build full-stack web apps for businesses in Pakistan and abroad: the interface, the backend and, where it helps, the AI. Clear scope, weekly progress, and a clean handover.",
  /** A calendar link (e.g. Calendly or Cal.com). Leave empty to hide the "Book a call" button. */
  bookingUrl: "",
};

export type Service = {
  title: string;
  description: string;
  examples: string;
};

export const services: Service[] = [
  {
    title: "Full-stack web apps",
    description: "A complete product from database to interface: React or Next.js on the front, Django or FastAPI behind it, with login, payments and deployment.",
    examples: "MVPs, SaaS products, dashboards, client portals",
  },
  {
    title: "AI chatbot over your documents",
    description: "An assistant that answers questions from your own policies, manuals or knowledge base, and says so when it doesn't know.",
    examples: "Customer support, internal help desks, product FAQs",
  },
  {
    title: "AI agents that automate a workflow",
    description: "Agents that read requests, call your tools and APIs, and ask a person before doing anything that can't be undone.",
    examples: "Order handling, lead routing, booking and matching",
  },
  {
    title: "AI features in your existing app",
    description: "Classification, summaries, structured data extraction or content generation, added to the product you already run.",
    examples: "Tagging tickets, drafting replies, turning text into clean data",
  },
  {
    title: "Backends and APIs",
    description: "Django or FastAPI services with authentication, roles, payments and tests, designed to be easy for the next developer to pick up.",
    examples: "REST APIs, admin panels, Stripe and PayPal, integrations",
  },
  {
    title: "Frontends and interfaces",
    description: "Fast, responsive React and Next.js interfaces, built from your design or shaped with you, and wired to your existing backend.",
    examples: "Landing pages, dashboards, redesigns, admin tools",
  },
];

export type CaseStudy = {
  title: string;
  illustration: ProjectIllustration;
  problem: string;
  built: string;
  result: string;
  stack: string[];
  repoUrl: string;
};

export const caseStudies: CaseStudy[] = [
  {
    title: "A support agent that asks before it acts",
    illustration: "route",
    problem:
      "A first version built on an off-the-shelf agent framework was slow and expensive: multi-step questions grew to over 15,000 tokens and sat in rate-limit queues for minutes.",
    built:
      "A support agent that answers from policy documents and asks a person to confirm before it changes anything, rebuilt around plain tool calls.",
    result:
      "Prompts about 80% smaller and replies in 1.8 to 2.8 seconds, checked against 6 core scenarios and 42 edge cases.",
    stack: ["FastAPI", "React", "ChromaDB", "LiteLLM", "Groq"],
    repoUrl: "https://github.com/tahir-A-ai",
  },
  {
    title: "One platform for finding local services",
    illustration: "radar",
    problem:
      "Finding a reliable plumber, electrician or other local service provider is hard, and providers struggle to reach the customers who need them.",
    built:
      "A platform that connects customers with service providers: customers describe the job in their own words, including Roman Urdu, and an agent finds matching providers nearby and ranks them by distance.",
    result:
      "Customers get work done quickly and easily, and providers get paid for their work, all in one place. Every decision the agent makes is recorded in an audit trail, covered by unit and integration tests.",
    stack: ["LangGraph", "Groq (llama-3.3-70b-versatile)", "FastAPI", "React"],
    repoUrl: "https://github.com/tahir-A-ai",
  },
  {
    title: "Answers about a codebase, from the code itself",
    illustration: "code",
    problem: "New developers lose hours searching an unfamiliar repository to answer simple questions.",
    built: "A tool that indexes a repository and answers questions about it using retrieval over the actual source files.",
    result: "Answers are based on the code that was retrieved, not on the model's guesses about how the project might work.",
    stack: ["Python", "Embeddings", "Vector search", "LLMs"],
    repoUrl: "https://github.com/tahir-A-ai",
  },
];

/** A real sequence, so it is shown numbered. */
export const process = [
  { title: "A short call", text: "We talk through what you need and whether I'm the right fit. No cost, no commitment." },
  { title: "Written scope and price", text: "You get what will be built, what won't, a timeline and a fixed price before any work starts." },
  { title: "Build, with weekly updates", text: "You see working progress every week and can steer early, not at the end." },
  { title: "Handover", text: "Code, setup notes and a walkthrough, so your team or the next developer can run it without me." },
];

/** Practical details. Remove or edit any line that doesn't match how you work. */
export const practicalities = [
  { label: "Clients", value: "Businesses in Pakistan and abroad" },
  { label: "Timezone", value: "PKT (UTC+5), with calls arranged around yours" },
  { label: "Language", value: "English or Urdu" },
  { label: "Working", value: "Directly or through Upwork, fixed price or hourly" },
];
