
import type {
  ModelPricing,
  QualityRequirement,
  TaskType,
  Tier,
} from "./types";

const ANTHROPIC_URL = "https://platform.claude.com/docs/en/about-claude/pricing";
const OPENAI_URL = "https://developers.openai.com/api/docs/pricing";
const GOOGLE_URL = "https://aistudio.google.com/docs/pricing";
const MISTRAL_URL = "https://docs.mistral.ai/inference/pricing";
const DEEPSEEK_URL = "https://api-docs.deepseek.com/quick_start/pricing";
const GROQ_URL = "https://console.groq.com/docs/models";

const CHECKED = "2026-12-19";

/**
 * Every price here must trace to PRICING_SOURCES.md.
 * Base tiers are judgment calls until each is backed by a benchmark link
 * in MODEL_TIERS.md; do not treat them as measured quality.
 */
export const MODELS: readonly ModelPricing[] = [
  // Anthropic
  {
    id: "claude-fable-5-2",
    provider: "anthropic",
    name: "Claude Fable 5.2",
    class: "flagship",
    inputPerM: 8,
    outputPerM: 40,
    cache: { readPerM: 0.2, writePerM: 10 },
    batchMultiplier: 0.5,
    baseTier: 1,
    sourceUrl: ANTHROPIC_URL,
    checkedOn: CHECKED,
    notes: "Cache write is the 5-minute rate.",
  },
  {
    id: "claude-sonnet-5-5",
    provider: "anthropic",
    name: "Claude Sonnet 5.5",
    class: "mid",
    inputPerM: 2,
    outputPerM: 10,
    cache: { readPerM: 0.1, writePerM: 2.5 },
    batchMultiplier: 0.5,
    baseTier: 2,
    sourceUrl: ANTHROPIC_URL,
    checkedOn: CHECKED,
  },
  {
    id: "claude-haiku-5-5",
    provider: "anthropic",
    name: "Claude Haiku 5.5",
    class: "small",
    inputPerM: 0.1,
    outputPerM: 0.5,
    cache: { readPerM: 0.01, writePerM: 0.125 },
    batchMultiplier: 0.5,
    baseTier: 3,
    sourceUrl: ANTHROPIC_URL,
    checkedOn: CHECKED,
    notes: "Prices apply to prompts up to 100k tokens; longer prompts cost 5x.",
  },

  // OpenAI
  {
    id: "gpt-6.3-astra",
    provider: "openai",
    name: "GPT-6.3 Astra",
    class: "flagship",
    inputPerM: 8,
    outputPerM: 40,
    cache: { readPerM: 0.4, writePerM: 10 },
    batchMultiplier: 0.5,
    baseTier: 1,
    sourceUrl: OPENAI_URL,
    checkedOn: CHECKED,
    notes: "Cached input $0.40/M; 30-minute cache write $10/M. Short-context rates under 272K input.",
  },
  {
    id: "gpt-6.2-sol",
    provider: "openai",
    name: "GPT-6.2 Sol",
    class: "mid",
    inputPerM: 2,
    outputPerM: 10,
    cache: { readPerM: 0.1, writePerM: 2.5 },
    batchMultiplier: 0.5,
    baseTier: 2,
    sourceUrl: OPENAI_URL,
    checkedOn: CHECKED,
    notes: "Cached input $0.10/M; 30-minute cache write $2.50/M. Short-context rates under 272K input.",
  },
  {
    id: "gpt-6-luna",
    provider: "openai",
    name: "GPT-6 Luna",
    class: "small",
    inputPerM: 0.1,
    outputPerM: 0.5,
    cache: { readPerM: 0.01, writePerM: 0.125 },
    batchMultiplier: 0.5,
    baseTier: 3,
    sourceUrl: OPENAI_URL,
    checkedOn: CHECKED,
    notes: "Cached input $0.01/M; 30-minute cache write $0.125/M. Short-context rates under 272K input.",
  },

  // Google
  {
    id: "gemini-3.1-pro-preview",
    provider: "google",
    name: "Gemini 3.1 Pro (Preview)",
    class: "flagship",
    inputPerM: 2,
    outputPerM: 12,
    cache: null,
    batchMultiplier: 0.5,
    baseTier: 1,
    sourceUrl: GOOGLE_URL,
    checkedOn: CHECKED,
    notes: "Rates for prompts up to 200k tokens. Caching disabled because cache storage fees are not modelled.",
  },
  {
    id: "gemini-3.6-flash",
    provider: "google",
    name: "Gemini 3.6 Flash",
    class: "mid",
    inputPerM: 0.75,
    outputPerM: 3.75,
    cache: null,
    batchMultiplier: 0.5,
    baseTier: 2,
    sourceUrl: GOOGLE_URL,
    checkedOn: CHECKED,
    notes: "Price doubles on 2027-01-01 to $1.50 input / $7.50 output per million tokens. Caching disabled because storage fees are not modelled.",
  },
  {
    id: "gemini-3.5-flash-lite",
    provider: "google",
    name: "Gemini 3.5 Flash-Lite",
    class: "small",
    inputPerM: 0.3,
    outputPerM: 2.5,
    cache: null,
    batchMultiplier: 0.5,
    baseTier: 3,
    sourceUrl: GOOGLE_URL,
    checkedOn: CHECKED,
    notes: "Caching disabled because cache storage fees are not modelled.",
  },

  // Mistral
  {
    id: "mistral-large-4",
    provider: "mistral",
    name: "Mistral Large 4",
    class: "flagship",
    inputPerM: 0.7,
    outputPerM: 2.1,
    cache: { readPerM: 0.07, writePerM: 0.7 },
    batchMultiplier: 1,
    baseTier: 2,
    sourceUrl: MISTRAL_URL,
    checkedOn: CHECKED,
    notes: "Page lists no batch discount.",
  },
  {
    id: "mistral-5-flash",
    provider: "mistral",
    name: "Mistral 5 Flash",
    class: "mid",
    inputPerM: 0.21,
    outputPerM: 0.6,
    cache: { readPerM: 0.025, writePerM: 0.21 },
    batchMultiplier: 1,
    baseTier: 3,
    sourceUrl: MISTRAL_URL,
    checkedOn: CHECKED,
    notes: "Page lists no batch discount.",
  },
  {
    id: "mistral-5-nano",
    provider: "mistral",
    name: "Mistral 5 Nano",
    class: "small",
    inputPerM: 0.105,
    outputPerM: 0.3,
    cache: { readPerM: 0.0125, writePerM: 0.105 },
    batchMultiplier: 1,
    baseTier: 3,
    sourceUrl: MISTRAL_URL,
    checkedOn: CHECKED,
    notes: "Page lists no batch discount.",
  },

  // DeepSeek
  {
    id: "deepseek-v4-pro",
    provider: "deepseek",
    name: "DeepSeek V4 Pro",
    class: "flagship",
    inputPerM: 1.32,
    outputPerM: 3.96,
    cache: { readPerM: 0.044, writePerM: 1.32 },
    batchMultiplier: 1,
    baseTier: 2,
    sourceUrl: DEEPSEEK_URL,
    checkedOn: CHECKED,
    notes: "Peak-hour list rates. Off-peak is half price; page lists no batch discount.",
  },
  {
    id: "deepseek-flash",
    provider: "deepseek",
    name: "DeepSeek V4.1 Flash",
    class: "small",
    inputPerM: 0.3,
    outputPerM: 1.2,
    cache: { readPerM: 0.006, writePerM: 0.3 },
    batchMultiplier: 1,
    baseTier: 3,
    sourceUrl: DEEPSEEK_URL,
    checkedOn: CHECKED,
    notes: "Peak-hour list rates. Off-peak is half price.",
  },

  // Groq - hosted open-weight GPT-OSS models
  {
    id: "groq-gpt-oss-120b",
    provider: "groq",
    name: "GPT-OSS 120B (Groq)",
    class: "flagship",
    inputPerM: 0.33,
    outputPerM: 0.71,
    cache: { readPerM: 0.165, writePerM: 0.33 },
    batchMultiplier: 1,
    baseTier: 2,
    sourceUrl: GROQ_URL,
    checkedOn: CHECKED,
    notes: "Open-weight. Cached input is modelled at a 50% discount; no additional cache-write fee or batch discount.",
  },
  {
    id: "groq-gpt-oss-20b",
    provider: "groq",
    name: "GPT-OSS 20B (Groq)",
    class: "small",
    inputPerM: 0.17,
    outputPerM: 0.36,
    cache: { readPerM: 0.085, writePerM: 0.17 },
    batchMultiplier: 1,
    baseTier: 3,
    sourceUrl: GROQ_URL,
    checkedOn: CHECKED,
    notes: "Open-weight. Cached input is modelled at a 50% discount; no additional cache-write fee or batch discount.",
  },
];

const BY_ID = new Map(MODELS.map((model) => [model.id, model]));

export function getModel(id: string): ModelPricing {
  const model = BY_ID.get(id);

  if (!model) {
    throw new Error(`Unknown model id: ${id}`);
  }

  return model;
}

export function isKnownModel(id: string): boolean {
  return BY_ID.has(id);
}

/**
 * Quality tier of a model for a task.
 * Classification and extraction are easier than average, so models one
 * step down still qualify. Code and agentic work compound errors, so
 * economy models are marked unsuitable (tier 4).
 */
export function tierFor(model: ModelPricing, task: TaskType): Tier {
  const base = model.baseTier;

  switch (task) {
    case "classification":
      return (base > 1 ? base - 1 : 1) as Tier;

    case "code":
    case "agentic":
      return base === 3 ? 4 : base;

    default:
      return base;
  }
}

/** Worst tier a model may have and still meet the requirement. */
export const MAX_TIER: Record<QualityRequirement, Tier> = {
  frontier: 1,
  "good-enough": 2,
  cheapest: 3,
};

export const TIER_LABEL: Record<Tier, string> = {
  1: "frontier",
  2: "strong",
  3: "economy",
  4: "not suited to this task",
};
