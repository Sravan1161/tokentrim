
import { MAX_TIER, MODELS, TIER_LABEL, getModel, tierFor } from "./models";
import type {
  LeverName,
  LineResult,
  ModelOption,
  ModelPricing,
  TaskType,
  WorkloadLine,
  WorkloadResult,
} from "./types";

export const COMMITTED_DISCOUNT = 0.2;

export const ROUTING_SHARE: Record<TaskType, number> = {
  classification: 0.7,
  chat: 0.4,
  summarisation: 0.4,
  rag: 0.4,
  code: 0.2,
  agentic: 0.15,
};

export const MIN_CACHE_PREFIX_TOKENS = 1024;
export const CACHE_WINDOWS_PER_MONTH = 30 * 24 * 12;
export const MAX_CACHE_HIT_RATE = 0.95;

export const LEVER_ORDER: readonly LeverName[] = [
  "downgrade",
  "routing",
  "caching",
  "batch",
  "committed",
];

const M = 1_000_000;

export function cacheHitRate(requests: number): number {
  if (requests <= 0) return 0;
  const lambda = requests / CACHE_WINDOWS_PER_MONTH;
  return Math.min(MAX_CACHE_HIT_RATE, 1 - Math.exp(-lambda));
}

interface CostOptions {
  caching?: boolean;
  batch?: boolean;
}

export function costOnModel(
  model: ModelPricing,
  requests: number,
  line: Pick<
    WorkloadLine,
    "inputTokens" | "outputTokens" | "repeatedPrefixShare" | "batchableShare"
  >,
  options: CostOptions = {},
): number {
  if (requests <= 0) return 0;

  const listInput = (line.inputTokens * model.inputPerM) / M;
  const output = (line.outputTokens * model.outputPerM) / M;

  let input = listInput;
  const prefixTokens = line.inputTokens * line.repeatedPrefixShare;

  if (
    options.caching &&
    model.cache &&
    prefixTokens >= MIN_CACHE_PREFIX_TOKENS
  ) {
    const hit = cacheHitRate(requests);
    const uncached = line.inputTokens - prefixTokens;

    const cachedInput =
      (uncached * model.inputPerM) / M +
      (prefixTokens *
        (hit * model.cache.readPerM +
          (1 - hit) * model.cache.writePerM)) /
        M;

    input = Math.min(listInput, cachedInput);
  }

  const batchFactor = options.batch
    ? 1 - line.batchableShare * (1 - model.batchMultiplier)
    : 1;

  return requests * (input + output) * batchFactor;
}

function pct(n: number): string {
  return `${Math.round(n * 100)}%`;
}

export function analyseLine(line: WorkloadLine): LineResult {
  const current = getModel(line.modelId);
  const n = line.requestsPerMonth;
  const baseline = costOnModel(current, n, line);

  const maxTier = MAX_TIER[line.quality];

  const candidates = MODELS.filter(
    (model) => tierFor(model, line.task) <= maxTier,
  );

  // Lever 1: choose the cheapest model that satisfies the quality requirement.
  const cheapest = candidates.reduce<ModelPricing | null>((best, model) => {
    if (!best) return model;

    return costOnModel(model, n, line) <
      costOnModel(best, n, line)
      ? model
      : best;
  }, null);

  const target =
    cheapest && costOnModel(cheapest, n, line) < baseline
      ? cheapest
      : current;

  const targetBase = costOnModel(target, n, line);

  // Lever 2: route easy requests only to models meeting the same quality bar.
  let routeShare = 0;
  let small: ModelPricing | null = null;

  if (line.quality !== "frontier") {
    const routable = MODELS.filter(
      (model) =>
        tierFor(model, line.task) <= maxTier &&
        model.id !== target.id,
    ).filter(
      (model) => costOnModel(model, n, line) < targetBase,
    );

    small = routable.reduce<ModelPricing | null>((best, model) => {
      if (!best) return model;

      return costOnModel(model, n, line) <
        costOnModel(best, n, line)
        ? model
        : best;
    }, null);

    if (small) {
      routeShare = ROUTING_SHARE[line.task];
    }
  }

  // Levers 3 and 4 apply to the models actually serving traffic.
  const parts: { model: ModelPricing; requests: number }[] = small
    ? [
        { model: target, requests: n * (1 - routeShare) },
        { model: small, requests: n * routeShare },
      ]
    : [{ model: target, requests: n }];

  const sum = (options: CostOptions) =>
    parts.reduce(
      (total, part) =>
        total + costOnModel(part.model, part.requests, line, options),
      0,
    );

  const mixBase = sum({});
  const mixCached = sum({ caching: true });
  const mixBatched = sum({ caching: true, batch: true });

  // Lever 5: committed-capacity discount.
  const optimised = mixBatched * (1 - COMMITTED_DISCOUNT);

  const levers: Record<LeverName, number> = {
    downgrade: baseline - targetBase,
    routing: targetBase - mixBase,
    caching: mixBase - mixCached,
    batch: mixCached - mixBatched,
    committed: mixBatched - optimised,
  };

  const options = candidates
    .map((model): ModelOption => {
      const cost = costOnModel(model, n, line, {
        caching: true,
        batch: true,
      });

      const tier = tierFor(model, line.task);

      return {
        modelId: model.id,
        monthlyCost: cost,
        tier,
        savingsVsCurrent: baseline - cost,
        tradeoff: `${TIER_LABEL[tier]} tier for ${line.task}${
          model.cache ? "" : "; no published cache pricing"
        }${
          model.batchMultiplier === 1 ? "; no batch discount" : ""
        }`,
      };
    })
    .sort((a, b) => a.monthlyCost - b.monthlyCost)
    .slice(0, 3);

  return {
    lineId: line.id,
    label: line.label,
    currentModelId: current.id,
    recommendedModelId: target.id,
    routing: {
      applied: small !== null,
      share: routeShare,
      smallModelId: small?.id ?? null,
    },
    baselineMonthly: baseline,
    optimisedMonthly: optimised,
    levers,
    totalMonthlySavings: baseline - optimised,
    options,
    reason: buildReason(
      line,
      current,
      target,
      small,
      routeShare,
      levers,
    ),
  };
}

function buildReason(
  line: WorkloadLine,
  current: ModelPricing,
  target: ModelPricing,
  small: ModelPricing | null,
  routeShare: number,
  levers: Record<LeverName, number>,
): string {
  const parts: string[] = [];

  if (target.id !== current.id) {
    parts.push(
      `${target.name} meets your "${line.quality}" bar for ${line.task} at a lower list price than ${current.name}.`,
    );
  } else if (line.quality === "frontier") {
    parts.push(
      `You need frontier quality, so ${current.name} stays; savings come from pricing levers only.`,
    );
  } else {
    parts.push(
      `${current.name} is already the cheapest model that meets your quality bar.`,
    );
  }

  if (small) {
    parts.push(
      `Route about ${pct(routeShare)} of easy requests to ${small.name} (assumed split).`,
    );
  }

  if (levers.caching > 0) {
    parts.push("Cache the repeated prefix.");
  }

  if (levers.batch > 0) {
    parts.push("Send deferrable traffic through the batch API.");
  }

  return parts.join(" ");
}

export function analyseWorkload(
  lines: readonly WorkloadLine[],
): WorkloadResult {
  const results = lines.map(analyseLine);

  const levers = Object.fromEntries(
    LEVER_ORDER.map((lever) => [
      lever,
      results.reduce((total, result) => total + result.levers[lever], 0),
    ]),
  ) as Record<LeverName, number>;

  const baselineMonthly = results.reduce(
    (total, result) => total + result.baselineMonthly,
    0,
  );

  const optimisedMonthly = results.reduce(
    (total, result) => total + result.optimisedMonthly,
    0,
  );

  const monthlySavings = baselineMonthly - optimisedMonthly;

  return {
    lines: results,
    baselineMonthly,
    optimisedMonthly,
    monthlySavings,
    annualSavings: monthlySavings * 12,
    levers,
    verdict:
      monthlySavings >= 1000
        ? "high-savings"
        : monthlySavings < 50
          ? "low-savings"
          : "moderate",
  };
}
