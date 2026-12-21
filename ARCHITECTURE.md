# Tokentrim — Architecture

## 1. Overview

Tokentrim is a Next.js application for estimating AI workload costs and exploring deterministic cost optimization opportunities.

The application separates its user interface from its calculation engine. This allows the cost calculation logic to be tested independently of the UI.

## 2. Technology stack

| Technology | Purpose |
|---|---|
| Next.js 16 | Application framework |
| React 19 | User interface |
| TypeScript | Type safety |
| CSS | Application styling |
| Vitest | Automated unit testing |
| GitHub Actions | Continuous integration |

## 3. Source structure

```text
src/
├── app/
│   ├── favicon.ico
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
└── lib/
    └── engine/
        ├── engine.test.ts
        ├── engine.ts
        ├── models.ts
        └── types.ts
```

### Application layer

- `src/app/page.tsx`: Main dashboard and workload interactions.
- `src/app/layout.tsx`: Root application layout and metadata.
- `src/app/globals.css`: Global application styling.

### Cost engine layer

- `types.ts`: TypeScript definitions for providers, models, workloads, optimization levers and results.
- `models.ts`: Model catalogue, pricing information and model-tier helpers.
- `engine.ts`: Cost calculations and optimization logic.
- `engine.test.ts`: Automated tests for the calculation engine.

## 4. Data model

### ModelPricing

Describes a model using:

- Provider and model identifier.
- Model name and class.
- Input and output price per million tokens.
- Cached-prefix read and write prices.
- Batch pricing multiplier.
- Quality tier.
- Pricing source and verification date.

### WorkloadLine

Represents one workload:

- Workload identifier and optional label.
- Selected model.
- Monthly request volume.
- Input and output tokens per request.
- Task category.
- Quality requirement.
- Repeated prompt-prefix share.
- Batchable request share.

### WorkloadResult

Contains:

- Results for individual workload lines.
- Baseline monthly cost.
- Optimized monthly cost.
- Monthly and annual savings.
- Savings by optimization lever.
- Overall savings verdict.

## 5. Cost calculation flow

The engine calculates baseline cost using request volume, input tokens, output tokens and model pricing.

The basic calculation is:

`Monthly cost = Requests × (Input token cost + Output token cost)`

Token costs are calculated using the model's published price per million tokens.

The optimization engine then evaluates possible savings using a defined sequence.

## 6. Optimization strategy

The engine applies the following order:

1. **Downgrade:** Evaluates less expensive models that satisfy the workload's quality requirement.
2. **Routing:** Estimates the portion of requests that can be handled by a smaller model based on task type.
3. **Caching:** Estimates savings from repeated prompt prefixes and cached-prefix pricing.
4. **Batch:** Applies the batch pricing multiplier to eligible traffic.
5. **Committed capacity:** Applies a 20% discount assumption.

The order is represented by `LEVER_ORDER` in `engine.ts`.

The purpose of ordered calculations is to avoid attributing the same savings to multiple optimization levers.

## 7. Caching assumptions

The engine uses:

- A minimum repeated prefix of 1,024 tokens.
- A maximum modeled cache hit rate of 95%.
- An estimated 30-day month with five-minute cache windows.

The cache hit-rate calculation is based on monthly request volume:

`hit rate = min(0.95, 1 - exp(-requests / cache windows))`

Caching is evaluated only when the selected model has cache pricing and the repeated prefix meets the minimum threshold.

## 8. Routing assumptions

Routing shares are task-dependent and are defined in `ROUTING_SHARE`.

The current estimates are:

| Task | Routing share |
|---|---:|
| Classification | 70% |
| Chat | 40% |
| Summarisation | 40% |
| RAG | 40% |
| Code | 20% |
| Agentic | 15% |

These are modeled assumptions, not measured production traffic results.

## 9. State and persistence

The dashboard supports adding, editing and removing workload lines.

Workload data is persisted in browser local storage so that the user's workload entries can remain available after a page refresh.

This is browser-local persistence, not centralized server-side storage or cross-device synchronization.

## 10. Testing and quality

The calculation engine has automated tests using Vitest.

The development verification process includes:

- `npm run typecheck`
- `npm run lint`
- `npm test`
- `npm run build`

The recorded test run passed 15 tests.

## 11. Current limitations

The current implementation is primarily a client-side workload calculator.

The following capabilities are not confirmed as implemented:

- LLM-powered natural-language workload intake.
- Server-side lead storage and email notifications.
- IP-based rate limiting.
- Enforced LLM spending limits.
- Public shareable workload URLs.
- Dynamic Open Graph image generation.
- Production deployment.

The pricing catalogue and optimization assumptions are estimates. Results should be treated as planning estimates rather than guaranteed provider invoices or measured production savings.

## 12. Future architecture improvements

Potential next improvements include:

- Schema-validated natural-language intake.
- Server-side APIs for lead management.
- Secure rate limiting and spending controls.
- Privacy-safe shareable reports.
- Pricing-data refresh and validation workflows.
- More extensive integration and end-to-end testing.
