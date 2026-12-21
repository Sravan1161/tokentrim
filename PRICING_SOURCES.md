
# Pricing sources

All prices are USD per 1 million tokens unless otherwise stated.
Prices are list-price assumptions used by `src/lib/engine/models.ts`.
Last checked: 2026-12-19.

These prices and model names must be rechecked against the linked provider pages before production use. Model availability, pricing tiers and discounts can change.

## Anthropic

Source: https://platform.claude.com/docs/en/about-claude/pricing

- Claude Fable 5.2: input $8 / output $40.
- Claude Sonnet 5.5: input $2 / output $10.
- Claude Haiku 5.5: input $0.10 / output $0.50 for prompts up to 100,000 tokens; longer prompts may have higher rates.
- Fable 5.2 cache write (5-minute): $10 / cache read: $0.20.
- Sonnet 5.5 cache write (5-minute): $2.50 / cache read: $0.10.
- Haiku 5.5 cache write (5-minute): $0.125 / cache read: $0.01.
- Batch API: 50% off eligible input and output tokens.

## OpenAI

Source: https://developers.openai.com/api/docs/pricing

Standard tier, short-context rates (under 272K input tokens).

- GPT-6.3 Astra: input $8 / cached input $0.40 / output $40.
- GPT-6.2 Sol: input $2 / cached input $0.10 / output $10.
- GPT-6 Luna: input $0.10 / cached input $0.01 / output $0.50.
- Cache-write assumptions: Astra $10, Sol $2.50, Luna $0.125 per million tokens for the 30-minute cache-write rate.
- Batch: 50% off eligible input and output, including cached input.

The engine models cache writes separately from cache reads.

## Google

Source: https://aistudio.google.com/docs/pricing

Gemini API paid-tier pricing assumptions:

- Gemini 3.1 Pro Preview: input $2 / output $12 for prompts up to 200K tokens.
- Gemini 3.6 Flash: input $0.75 / output $3.75; scheduled price increase on 2027-01-01 to $1.50 / $7.50.
- Gemini 3.5 Flash-Lite: input $0.30 / output $2.50.
- Eligible batch requests are modelled at a 50% discount.

Important modelling limitation:

Google context caching has separate storage charges. The current engine does not calculate those storage fees. Therefore, Google caching is disabled (`cache: null`) rather than showing potentially overstated savings.

## Mistral

Source: https://docs.mistral.ai/inference/pricing

- Mistral Large 4: input $0.70 / cached input $0.07 / output $2.10.
- Mistral 5 Flash: input $0.21 / cached input $0.025 / output $0.60.
- Mistral 5 Nano: input $0.105 / cached input $0.0125 / output $0.30.
- No batch discount is assumed in the engine.

## DeepSeek

Source: https://api-docs.deepseek.com/quick_start/pricing

- DeepSeek V4 Pro: cache miss $1.32 / cache hit $0.044 / output $3.96.
- DeepSeek V4.1 Flash: cache miss $0.30 / cache hit $0.006 / output $1.20.
- These are peak-hour rates. Off-peak pricing may be lower.
- No batch discount is assumed.

## Groq

Source: https://console.groq.com/docs/models

- GPT-OSS 120B: input $0.33 / cached input $0.165 / output $0.71.
- GPT-OSS 20B: input $0.17 / cached input $0.085 / output $0.36.
- Cached-input estimates use a 50% discount.
- Cache writes use the ordinary input rate; no additional write premium is modelled.
- No batch discount is assumed.

## Modelling assumptions and limitations

- Minimum cacheable prefix: 1,024 tokens. This is an engine assumption and must be checked against each provider's current requirements.
- Cache-hit rate is estimated from monthly request volume and assumed cache windows. It is not measured from actual traffic.
- A five-minute common cache-window assumption is used in the current engine; actual provider cache behaviour differs.
- Google cache storage costs are not modelled, so Google caching is disabled.
- Meterline committed-capacity discount: 20%, as specified in the assignment brief. This is an assumption, not a guaranteed customer discount.
- Batch eligibility and pricing vary by provider and endpoint.
- Prices are not currency-converted; calculations use USD.
- Model tiers are judgment-based, not independently benchmarked.
