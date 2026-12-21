# Tokentrim — Prompt Documentation

## 1. Current implementation

The current Tokentrim application uses a deterministic TypeScript calculation engine.

An LLM is not currently integrated into the application. The calculations do not depend on AI-generated responses.

## 2. Planned natural-language workload intake

A future version could allow users to describe their AI workload in ordinary language.

Example user input:

"I process 500,000 customer support requests every month. Each request uses around 2,000 input tokens and 500 output tokens. I want good quality at a reasonable cost."

## 3. Proposed extraction prompt

The following is a proposed prompt for a future LLM integration. It is not currently executed by the application.

You are an AI workload configuration assistant.

Extract structured workload information from the user's description.

Identify:
- Workload name or label
- Monthly request volume
- Average input tokens per request
- Average output tokens per request
- Task type
- Quality requirement
- Repeated prompt prefix share
- Batchable workload share

Rules:
- Never invent missing numerical values.
- Return null for unknown fields.
- Use only supported task and quality categories.
- Do not calculate or invent model pricing.
- Return valid JSON only.

## 4. Proposed output structure

Example JSON:

{
  "label": "Customer support",
  "requestsPerMonth": 500000,
  "inputTokens": 2000,
  "outputTokens": 500,
  "task": "chat",
  "quality": "good-enough",
  "repeatedPrefixShare": 0.5,
  "batchableShare": 0.2
}

This is an illustrative example of the planned extraction format, not a live application response.

## 5. Validation before calculations

Any future LLM output should be validated before entering the calculation engine.

Validation should check:
- Required numerical values.
- Non-negative token and request counts.
- Supported task categories.
- Supported quality categories.
- Percentage values within the accepted range.
- Valid JSON structure.

## 6. Design principle

LLMs may help interpret natural-language workload descriptions, but financial calculations should remain deterministic and independently testable.
