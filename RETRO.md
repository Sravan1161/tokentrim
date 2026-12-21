# Tokentrim — Project Retrospective

## What went well

- Breaking the assignment into smaller development phases made the work easier to organize.
- Separating the calculation engine from the UI kept the core business logic easier to maintain.
- Using TypeScript helped identify implementation errors during development.
- Vitest provided automated checks for the cost calculation engine.
- The application supports multiple workload entries and combined cost analysis.
- Browser localStorage allows users to retain workload entries after refreshing the page.
- The project passed type checking, linting, automated tests and production build verification.

## Challenges faced

- Understanding and organizing AI model pricing across multiple providers.
- Designing optimization calculations that apply multiple savings strategies consistently.
- Resolving TypeScript errors during implementation.
- Addressing Windows-specific build compatibility issues.
- Balancing implementation, testing and documentation within the assignment timeline.

## What could be improved

- Validate model pricing against official provider pricing pages more frequently.
- Add clearer explanations of assumptions behind estimated savings.
- Improve automated testing with additional edge cases and UI tests.
- Add backend persistence and secure user accounts if the product requires them.
- Implement natural-language workload input with appropriate validation.
- Add shareable reports and production deployment.

## Key learnings

- Financial calculations should be deterministic, testable and independent of AI-generated responses.
- Pricing assumptions must be transparent because estimated savings depend on workload characteristics.
- A modular architecture makes debugging and future development easier.
- Automated tests and production builds are important parts of delivery, not just final checks.
- Documentation should clearly distinguish implemented features from planned features.

## Next steps

1. Validate and maintain the model pricing catalogue.
2. Expand calculation and UI test coverage.
3. Improve the dashboard's usability and accessibility.
4. Consider backend functionality for persistence and lead management.
5. Complete deployment and verify the application in an incognito browser.
