# Tokentrim — Development Log

## Development period

December 15–21, 2026

**Reported working hours:**
- December 15–18: Approximately 8–12 hours per day.
- December 19–21: 12 hours per day.
- Estimated total: 68–84 hours.

## December 15 — Assignment understanding and planning

**Work completed:**
- Read and analyzed the Credex Web Development Intern assignment.
- Identified the main problem: helping businesses understand and reduce AI workload costs.
- Broke the assignment into workload input, cost calculation, optimization, results and documentation.
- Considered the expected user experience and application workflow.
- Planned the initial development approach.

**Learning:** Understood the importance of making AI cost estimates understandable and actionable.

## December 16 — Provider and pricing research

**Work completed:**
- Researched AI model providers and their pricing structures.
- Compared input-token and output-token pricing.
- Investigated model capabilities and quality categories.
- Reviewed caching and batch pricing concepts.
- Started organizing model and provider information for the application.

**Learning:** Different providers use different pricing structures, so a consistent internal model was needed for comparison.

## December 17 — Architecture and calculation planning

**Work completed:**
- Planned the application architecture.
- Designed workload data structures.
- Defined provider, model, task and quality categories.
- Planned the baseline cost calculation.
- Designed the five optimization approaches: downgrade, routing, caching, batch processing and committed capacity.
- Considered how to prevent savings from being counted more than once.

**Learning:** Separating calculation logic from presentation makes the system easier to test and maintain.

## December 18 — Project preparation

**Work completed:**
- Prepared the project structure and implementation plan.
- Reviewed the Next.js and TypeScript development approach.
- Planned the dashboard interactions and workload management flow.
- Prepared for implementing the cost engine and automated tests.

**Learning:** A clear project structure helps reduce complexity during implementation.

## December 19 — Core implementation

**Work completed:**
- Set up the Next.js and TypeScript application.
- Configured Vitest and GitHub Actions.
- Created the model and pricing catalogue covering six providers and sixteen models.
- Implemented the deterministic cost engine.
- Implemented five optimization levers.
- Added automated engine tests.
- Started building the workload dashboard.

**Learning:** Deterministic calculations and typed data structures make optimization results easier to verify.

## December 20 — Debugging and refinement

**Work completed:**
- Debugged TypeScript and application issues.
- Worked through testing and build compatibility problems on Windows.
- Refined workload calculations.
- Improved application reliability.
- Repeatedly checked the implementation while resolving errors.

**Learning:** Debugging and verification are essential parts of building a reliable application.

## December 21 — Testing and submission preparation

**Work completed:**
- Tested adding multiple workloads.
- Tested editing and deleting workloads.
- Verified combined workload analysis.
- Tested browser refresh and local-storage persistence.
- Passed TypeScript checks and ESLint.
- Passed all 15 automated tests.
- Completed the production build.
- Initialized Git and pushed the project to a public GitHub repository.
- Started preparing the required submission documentation.

**Learning:** Testing complete user workflows is important in addition to testing individual calculation functions.

## Current project status

The dashboard, workload management flow and deterministic optimization engine have been implemented and tested.

The following assignment requirements remain outstanding or unverified:

- Natural-language workload intake using an LLM.
- Backend lead capture and email workflow.
- Rate limiting and LLM spending controls.
- Public shareable reports and dynamic social preview images.
- Production deployment and accessibility verification.

These items are identified as remaining work rather than completed functionality.
