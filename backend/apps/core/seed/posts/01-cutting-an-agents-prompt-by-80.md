---
title: Cutting an agent's prompt by 80%
slug: cutting-an-agents-prompt-by-80
research: true
published_at: 2026-11-14T10:00:00+05:00
excerpt: What happened when I replaced a code-writing agent with plain JSON tool calls, and how I checked it still worked.
---
I built ParcelPilot, a customer-support agent, on top of a smolagents `CodeAgent` because it was the fastest way to get something working. At each step the model writes a little Python, runs it, reads the result and continues. For a demo, that is great.

Then I started asking it multi-step questions.

## The baseline got expensive fast

Running Llama-3 70B on Groq, a multi-step query had grown to **15,196 cumulative tokens by step 3**. On Groq's rate limits that size had a direct cost in time: requests sat in queues of **200 to more than 850 seconds**. Nobody waits fourteen minutes for a support reply.

The cause wasn't mysterious. A code agent carries a lot with it on every step:

- instructions on how to write and format code,
- the available tools described as importable functions,
- every previous step's code and its output.

Each step re-sends all of it. ParcelPilot only needed a handful of well-defined actions, so most of that context was overhead.

## Replacing it with plain tool calls

I rewrote the loop as a custom tool-calling agent. Each tool is a JSON schema with a name, a description and typed arguments. The model picks a tool and fills in the arguments; my code runs it and returns the result. LiteLLM sits in between, so changing model providers doesn't mean rewriting the loop.

```python
response = litellm.completion(
    model=MODEL,
    messages=history,
    tools=TOOLS,  # JSON schemas, not code
)
call = response.choices[0].message.tool_calls[0]

if call.function.name in STATE_CHANGING_TOOLS:
    return ask_human_to_confirm(call)

result = run_tool(call)
```

The prompt dropped to roughly **1,200–2,500 tokens per request, about 80% smaller**, and responses came back in **1.8 to 2.8 seconds**.

A side effect I liked: because every action is a named tool, putting a human confirmation in front of anything that changes state became a single check. The agent can look things up freely, but it has to ask before it acts.

## Checking it didn't get worse

A faster agent that gives wrong answers is worse than a slow one that gives right ones, so speed alone proved nothing. I ran both agents through the same test set:

- **6 canonical scenarios** covering the main conversations a support agent should handle,
- a **42-case edge matrix** built from the inputs that usually break agents: missing details, ambiguous requests, requests for actions the agent shouldn't take.

The token and latency numbers above come from those runs, not from one good conversation.

## When I'd still reach for a code agent

Code agents earn their overhead when the task is open-ended and the right sequence of steps isn't known in advance. When the set of actions is small and well defined, as in most support flows, an explicit tool schema is cheaper, faster and much easier to put guardrails around.

*This is a draft written from my project notes. I'll add the full results table and failure cases soon.*
