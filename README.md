# Tokentrim â€” LLM Cost Optimizer

**Find smarter ways to reduce your AI API spending.**

Tokentrim is a web-based LLM cost optimization tool designed for developers and teams using multiple AI models. It compares workload costs and estimates potential savings through model downgrades, intelligent routing, prompt caching, batch processing, and committed-use discounts.

**Live Demo:** https://tokentrim-iota-ten.vercel.app/
**GitHub Repository:** https://github.com/Sravan1161/tokentrim

## Screenshots

<!-- Add at least three genuine application screenshots before submission. -->

| Dashboard | Workload Management |
|---|---|
| ![Tokentrim dashboard](docs/screenshots/dashboard.png) | ![Workload management](docs/screenshots/workloads.png) |

| Cost Optimization Results |
|---|
| ![Optimization results](docs/screenshots/results.png) |

## Demo Video

**Video walkthrough:** https://www.loom.com/share/f1d509de3a5a4c9ba502d93e8e407657

The walkthrough should demonstrate:
- Adding and editing AI workloads.
- Comparing current and optimized costs.
- Understanding the savings from individual optimization strategies.
- Refreshing the application and verifying saved workloads.

## Features

### Implemented

- **Multi-provider model catalog:** Compare supported models across OpenAI, Anthropic, Google Gemini, Mistral, DeepSeek, and other hosted open-weight models.
- **Workload management:** Add, edit, and delete workload entries.
- **Traffic estimation:** Configure monthly requests, input/output tokens, task type, quality requirements, repeated-prefix share, and batchable traffic.
- **Deterministic cost engine:** Calculate estimated baseline and optimized spending using model pricing data and documented assumptions.
- **Five optimization strategies:**
  1. Model downgrading.
  2. Intelligent model routing.
  3. Prompt caching.
  4. Batch processing.
  5. Committed-use discounts.
- **Quality-aware recommendations:** Avoid recommending models below the required quality tier.
- **Optimization breakdown:** Compare estimated spending and savings across optimization strategies.
- **Persistent browser storage:** Workloads are saved in localStorage and remain available after refreshing the browser.
- **Responsive interface:** Built with Tailwind CSS for different screen sizes.

### Current limitations

The following assignment features are not implemented in this version:

- Live LLM-powered natural-language workload intake.
- Backend database and server-side lead storage.
- Transactional email delivery.
- Per-IP rate limiting and daily LLM spending limits.
- Public shareable optimization reports.
- Dynamic Open Graph report images.

The application currently performs calculations locally in the browser. Its cost estimates depend on the pricing data and assumptions documented in the repository.

## Technology Stack

| Technology | Purpose |
|---|---|
| Next.js 16 | Application framework |
| React 19 | User interface |
| TypeScript | Type safety |
| Tailwind CSS 4 | Styling |
| Vitest | Automated testing |
| ESLint 9 | Code quality |
| Vercel | Deployment |
| Browser localStorage | Workload persistence |

## Getting Started

### Prerequisites

- Node.js compatible with Next.js 16.
- npm.
- Git.

### Installation

Clone the repository:

```bash
git clone https://github.com/Sravan1161/tokentrim.git
cd tokentrim
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open:

http://localhost:3000

### Available Commands

| Command | Description |
|---|---|
| `npm run dev` | Start development server |
| `npm run build` | Create production build |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run TypeScript checks |
| `npm test` | Run Vitest test suite |

No API keys or environment variables are required for the current implementation.

### Production Deployment

The application is deployed on Vercel.

**Live application:** https://tokentrim-iota-ten.vercel.app/

To deploy your own instance:

1. Fork or import the GitHub repository into Vercel.
2. Allow Vercel to detect the Next.js framework.
3. Deploy the project.
4. Open the generated deployment URL.

## Architecture Overview

The current application follows a browser-based architecture:

```text
User
  |
  v
Next.js Application
  |
  v
React User Interface
  |
  +---- Workload Management
  |
  +---- Model Pricing Catalog
  |
  +---- Deterministic Cost Engine
  |       |
  |       +---- Baseline Calculation
  |       +---- Model Downgrading
  |       +---- Intelligent Routing
  |       +---- Prompt Caching
  |       +---- Batch Processing
  |       +---- Committed Discounts
  |
  +---- Optimization Results
  |
  +---- Browser localStorage
```

The cost engine calculates estimates locally without requiring an external LLM API.

See [ARCHITECTURE.md](ARCHITECTURE.md) for further details.

## Testing

The project includes 15 automated tests covering the deterministic cost engine.

Test coverage includes:

- Baseline spending calculations.
- Zero-traffic workloads.
- Quality-tier restrictions.
- Optimization savings.
- Prevention of double-counting.
- Prompt caching assumptions.
- Batch discount handling.
- Committed-use discounts.
- Model recommendations.
- Pricing catalog integrity.

Run the tests:

```bash
npm test
```

Additional validation:

```bash
npm run lint
npm run typecheck
npm run build
```

## Lighthouse Results

Latest recorded mobile Lighthouse results:

| Category | Score |
|---|---:|
| Performance | 87 |
| Accessibility | 100 |
| Best Practices | 100 |
| SEO | 100 |

These are observed results from a Lighthouse test of the deployed application. Scores may vary between test runs.

## Engineering Trade-offs

1. **Local-first architecture:** Browser localStorage keeps the initial implementation simple and avoids infrastructure costs, but data is not synchronized across devices.
2. **Deterministic calculations:** The cost engine uses explicit formulas instead of an LLM for financial calculations, improving predictability and testability.
3. **Documented pricing assumptions:** Pricing and optimization estimates depend on the maintained model catalog and assumptions; actual provider invoices may differ.
4. **Quality-aware optimization:** Cost reduction is constrained by task quality requirements, rather than automatically selecting the cheapest model.
5. **Limited backend functionality:** A backend, authentication, lead capture, email delivery, and public report sharing were left outside the implemented scope.

## Project Structure

```text
tokentrim/
â”œâ”€â”€ .github/
â”‚   â””â”€â”€ workflows/
â”‚       â””â”€â”€ ci.yml
â”œâ”€â”€ src/
â”‚   â”œâ”€â”€ app/
â”‚   â””â”€â”€ lib/
â”‚       â””â”€â”€ engine/
â”œâ”€â”€ public/
â”œâ”€â”€ ARCHITECTURE.md
â”œâ”€â”€ BUILD_LOG.md
â”œâ”€â”€ CUSTOMER_CONVERSATIONS.md
â”œâ”€â”€ DEVLOG.md
â”œâ”€â”€ GTM.md
â”œâ”€â”€ LANDING_COPY.md
â”œâ”€â”€ METRICS.md
â”œâ”€â”€ MODEL_TIERS.md
â”œâ”€â”€ PRICING_SOURCES.md
â”œâ”€â”€ PROMPTS.md
â”œâ”€â”€ RETRO.md
â”œâ”€â”€ TESTS.md
â”œâ”€â”€ UNIT_ECONOMICS.md
â”œâ”€â”€ package.json
â””â”€â”€ README.md
```

## Author

Developed as a web development assignment project.

**Repository:** https://github.com/Sravan1161/tokentrim
**Deployment:** https://tokentrim-iota-ten.vercel.app/

