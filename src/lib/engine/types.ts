export type Provider =
  | "anthropic"
  | "openai"
  | "google"
  | "mistral"
  | "deepseek"
  | "groq";

export type ModelClass = "flagship" | "mid" | "small";

export type TaskType =
  | "chat"
  | "classification"
  | "summarisation"
  | "code"
  | "rag"
  | "agentic";

export type QualityRequirement = "frontier" | "good-enough" | "cheapest";

/** 1 = frontier, 2 = strong, 3 = economy, 4 = not suitable for this task. */
export type Tier = 1 | 2 | 3 | 4;

export interface ModelPricing {
  id: string;
  provider: Provider;
  name: string;
  class: ModelClass;
  /** USD per 1M input tokens at list price. */
  inputPerM: number;
  /** USD per 1M output tokens at list price. */
  outputPerM: number;
  /** Cached-prefix pricing, or null if the provider publishes none. */
  cache: { readPerM: number; writePerM: number } | null;
  /** Multiplier applied to all token prices on batch traffic. 1 = no batch discount. */
  batchMultiplier: number;
  /** Quality tier before task adjustments. See MODEL_TIERS.md. */
  baseTier: 1 | 2 | 3;
  sourceUrl: string;
  checkedOn: string;
  notes?: string;
}

export interface WorkloadLine {
  id: string;
  label?: string;
  modelId: string;
  requestsPerMonth: number;
  inputTokens: number;
  outputTokens: number;
  task: TaskType;
  quality: QualityRequirement;
  /** 0..1, share of input tokens that is an identical repeated prefix. */
  repeatedPrefixShare: number;
  /** 0..1, share of requests that can wait up to 24 hours. */
  batchableShare: number;
}

export type LeverName =
  | "downgrade"
  | "routing"
  | "caching"
  | "batch"
  | "committed";

export interface ModelOption {
  modelId: string;
  monthlyCost: number;
  tier: Tier;
  savingsVsCurrent: number;
  tradeoff: string;
}

export interface LineResult {
  lineId: string;
  label?: string;
  currentModelId: string;
  recommendedModelId: string;
  routing: {
    applied: boolean;
    share: number;
    smallModelId: string | null;
  };
  baselineMonthly: number;
  optimisedMonthly: number;
  /** Monthly savings per lever. Applied in this order; they sum to the total. */
  levers: Record<LeverName, number>;
  totalMonthlySavings: number;
  options: ModelOption[];
  reason: string;
}

export interface WorkloadResult {
  lines: LineResult[];
  baselineMonthly: number;
  optimisedMonthly: number;
  monthlySavings: number;
  annualSavings: number;
  levers: Record<LeverName, number>;
  verdict: "high-savings" | "moderate" | "low-savings";
}
