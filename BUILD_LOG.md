# Tokentrim — Build Log

## Project overview

Tokentrim is an AI workload cost analysis and optimization dashboard. It helps users estimate monthly AI model spending and explore potential savings through different optimization strategies.

**Development period:** December 15–21, 2026  
**Reported working time:** Approximately 68–84 hours

The hours are estimates based on the development schedule, not automated time tracking.

## Day-by-day development

### December 15 — Assignment understanding and planning
**Estimated time:** 8–12 hours

- Read and analyzed the assignment requirements.
- Identified the problem of understanding and controlling AI workload costs.
- Broke the assignment into workload input, cost calculation, optimization, results and documentation.
- Planned the application workflow and initial development approach.

### December 16 — AI provider and pricing research
**Estimated time:** 8–12 hours

- Researched AI providers and model pricing structures.
- Compared input and output token pricing.
- Reviewed model capabilities and possible model tiers.
- Considered caching, batch processing and model selection as cost optimization opportunities.
- Organized the pricing information for the model catalogue.

### December 17 — Architecture and calculation planning
**Estimated time:** 8–12 hours

- Planned the application architecture and data structures.
- Defined the provider, model, task and quality classifications.
- Planned baseline workload cost calculations.
- Designed the five optimization levers: downgrade, routing, caching, batch processing and committed usage.
- Considered how to apply optimizations in a consistent order and avoid double-counting savings.

### December 18 — Project preparation
**Estimated time:** 8–12 hours

- Prepared the project structure and development approach.
- Planned the Next.js and TypeScript implementation.
- Worked through the dashboard workflow and how users would enter and review workloads.
- Prepared for the core implementation phase.

### December 19 — Core implementation
**Time:** Approximately 12 hours

- Implemented the Next.js and TypeScript project foundation.
- Set up Vitest and automated testing.
- Added GitHub Actions workflow configuration.
- Created the model catalogue covering six providers and sixteen models.
- Implemented the deterministic cost calculation engine.
- Implemented the five optimization levers.
- Added initial automated engine tests.
- Started implementing the dashboard interface.

### December 20 — Debugging and refinement
**Time:** Approximately 12 hours

- Worked through TypeScript errors and implementation issues.
- Refined the cost calculation and optimization logic.
- Addressed test and build compatibility issues on Windows.
- Improved the application after reviewing the implementation.
- Re-ran development checks while resolving issues.

### December 21 — Testing, verification and documentation
**Time:** Approximately 12 hours

- Tested adding, editing and removing workload entries.
- Tested combined workload analysis.
- Checked that saved workload data persisted after refreshing the browser.
- Ran the TypeScript type check successfully.
- Ran ESLint successfully.
- Ran the automated test suite successfully: 15 tests passed.
- Ran the production build successfully using the WebAssembly SWC workaround required by the local Windows environment.
- Initialized the Git repository and pushed the project to GitHub.
- Prepared project documentation.

## Implementation summary

### Implemented

- Next.js application with TypeScript.
- AI model catalogue containing six providers and sixteen models.
- Deterministic workload cost calculation engine.
- Five cost optimization levers:
  - Model downgrade
  - Task-based routing
  - Prompt caching
  - Batch processing
  - Committed usage discount assumption
- Workload creation, editing and deletion.
- Combined workload analysis.
- Browser localStorage persistence.
- Automated tests for the calculation engine.

### Verification completed

| Check | Result |
|---|---|
| TypeScript type check | Passed |
| ESLint | Passed |
| Vitest | 15 tests passed |
| Production build | Passed |
| Manual workload interaction checks | Completed |
| Browser refresh persistence check | Completed |
| GitHub push | Completed |

## Engineering decisions

- **Next.js and TypeScript:** Used for a structured application with type checking.
- **Deterministic calculations:** Used predictable formulas instead of relying on an LLM for financial calculations.
- **Separate engine module:** Kept pricing and optimization calculations separate from the user interface.
- **Automated tests:** Used Vitest to verify calculation behavior.
- **Local persistence:** Used browser localStorage for the current implementation without requiring a backend.

## Current limitations and future work

The following features are not implemented or have not been verified as part of this build:

- Natural-language workload intake using an LLM.
- Backend persistence and lead capture.
- Email notifications or lead delivery.
- Server-side rate limiting and LLM usage caps.
- Public shareable reports.
- Dynamic Open Graph report images.
- Production deployment and public URL verification.

The current application should therefore be understood as a working frontend and deterministic cost-analysis prototype, not a fully deployed production service.

## Reflection

The project involved planning, researching pricing structures, designing a calculation engine, implementing the interface, debugging and testing. Separating the calculation engine from the UI helped make the cost logic easier to maintain and test.

The next development phase should focus on validating pricing assumptions, improving the user experience, adding backend capabilities where required and completing production deployment.
