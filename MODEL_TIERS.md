# Model tiers

Tiers: **1 = frontier**, **2 = strong**, **3 = economy**, **4 = not suited to this task**.
Quality requirements map to a worst allowed tier: "must stay frontier" = 1, "good enough is fine" = 2, "cheapest that works" = 3.

> **Status: draft. The placements below are judgment calls. The benchmark links are NOT yet filled in.**
> The brief requires a public benchmark, leaderboard, or provider-documentation link for every placement. Until each row has one, treat the tier as unverified. Do not submit with `TODO` rows.

## Base tier per model

| Model | Class | Base tier | Source | Judgment note |
|---|---|---|---|---|
| Claude Fable 5.2 | flagship | 1 | TODO benchmark link | Provider's top public model |
| Claude Sonnet 5.5 | mid | 2 | TODO benchmark link | |
| Claude Haiku 5.5 | small | 3 | TODO benchmark link | |
| GPT-6.3 Astra | flagship | 1 | TODO benchmark link | Provider's top priced model |
| GPT-6.2 Sol | mid | 2 | TODO benchmark link | |
| GPT-6 Luna | small | 3 | TODO benchmark link | |
| Gemini 3.1 Pro (Preview) | flagship | 1 | TODO benchmark link | Preview model |
| Gemini 3.6 Flash | mid | 2 | TODO benchmark link | |
| Gemini 3.5 Flash-Lite | small | 3 | TODO benchmark link | |
| Mistral Large 4 | flagship | 2 | TODO benchmark link | Placed below frontier by judgment, no benchmark yet |
| Mistral 5 Flash | mid | 3 | TODO benchmark link | |
| Mistral 5 Nano | small | 3 | TODO benchmark link | |
| DeepSeek V4 Pro | flagship | 2 | TODO benchmark link | Placed below frontier by judgment, no benchmark yet |
| DeepSeek V4.1 Flash | small | 3 | TODO benchmark link | |
| GPT-OSS 120B (Groq) | flagship | 2 | TODO benchmark link | Open-weight |
| GPT-OSS 20B (Groq) | small | 3 | TODO benchmark link | Open-weight |

## Task adjustments (rules in `tierFor`)

- **Classification / extraction:** a model one tier lower still qualifies (tier 2 counts as 1, tier 3 counts as 2). Rationale: narrow, well-specified tasks are where small models do best. TODO: cite an extraction or classification benchmark.
- **Code generation and agentic / multi-step:** economy models (tier 3) are marked tier 4, unsuitable. Rationale: errors compound over multi-step work. TODO: cite a coding or agentic benchmark.
- **Chat, summarisation, RAG/Q&A:** base tier unchanged.

## Where judgment was used
- Every base tier above, until benchmarks are linked.
- Mistral 5 Flash is "mid" by price but tier 3 by quality, so Mistral has no tier-2 model other than Large 4.
- Routing assumes a small model handles "easy" requests acceptably; the split per task is in `ROUTING_SHARE` in `engine.ts` and is an assumption, not a measurement.
