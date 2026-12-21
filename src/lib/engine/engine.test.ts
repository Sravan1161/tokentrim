import { describe, expect, it } from "vitest";
import {
  COMMITTED_DISCOUNT,
  LEVER_ORDER,
  analyseLine,
  analyseWorkload,
  cacheHitRate,
  costOnModel,
} from "./engine";
import { MODELS, getModel, tierFor, MAX_TIER } from "./models";
import type { WorkloadLine } from "./types";

function makeLine(overrides: Partial<WorkloadLine> = {}): WorkloadLine {
  return {
    id: "l1",
    modelId: "gpt-6.2-sol",
    requestsPerMonth: 40_000,
    inputTokens: 2_000,
    outputTokens: 500,
    task: "chat",
    quality: "good-enough",
    repeatedPrefixShare: 0,
    batchableShare: 0,
    ...overrides,
  };
}

describe("cost engine: baseline", () => {
  it("computes current spend from per-token list prices", () => {
    // 2,000 in * $2/M + 500 out * $10/M = $0.009 per request; x 40,000.
    const result = analyseLine(makeLine());
    expect(result.baselineMonthly).toBeCloseTo(360, 6);
  });

  it("returns zero everywhere for a line with no traffic", () => {
    const result = analyseLine(makeLine({ requestsPerMonth: 0 }));
    expect(result.baselineMonthly).toBe(0);
    expect(result.optimisedMonthly).toBe(0);
    expect(result.totalMonthlySavings).toBe(0);
  });
});

describe("cost engine: quality gate", () => {
  it("never recommends a model below the required tier", () => {
    for (const task of [
      "chat",
      "classification",
      "summarisation",
      "code",
      "rag",
      "agentic",
    ] as const) {
      for (const quality of ["frontier", "good-enough", "cheapest"] as const) {
        const result = analyseLine(
          makeLine({ modelId: "claude-fable-5-2", task, quality }),
        );
        const rec = getModel(result.recommendedModelId);
        expect(tierFor(rec, task)).toBeLessThanOrEqual(MAX_TIER[quality]);
      }
    }
  });

  it("does not route to a small model when quality must stay frontier", () => {
    const result = analyseLine(
      makeLine({ modelId: "claude-fable-5-2", quality: "frontier" }),
    );
    expect(result.routing.applied).toBe(false);
    expect(result.levers.routing).toBe(0);
  });

  it("does not upgrade a model that is already below the requirement", () => {
    const result = analyseLine(
      makeLine({ modelId: "claude-haiku-5-5", quality: "frontier" }),
    );
    expect(result.recommendedModelId).toBe("claude-haiku-5-5");
    expect(result.levers.downgrade).toBe(0);
  });
});

describe("cost engine: levers", () => {
  it("lever savings add up exactly to total savings", () => {
    const result = analyseLine(
      makeLine({
        modelId: "claude-fable-5-2",
        requestsPerMonth: 200_000,
        inputTokens: 6_000,
        repeatedPrefixShare: 0.7,
        batchableShare: 0.5,
      }),
    );
    const leverSum = LEVER_ORDER.reduce((s, l) => s + result.levers[l], 0);
    expect(leverSum).toBeCloseTo(result.totalMonthlySavings, 6);
    expect(result.baselineMonthly - result.optimisedMonthly).toBeCloseTo(
      result.totalMonthlySavings,
      6,
    );
  });

  it("does not double-count caching on a model that was replaced", () => {
    const line = makeLine({
      modelId: "claude-fable-5-2",
      requestsPerMonth: 100_000,
      inputTokens: 8_000,
      outputTokens: 500,
      repeatedPrefixShare: 0.8,
    });
    const result = analyseLine(line);
    expect(result.recommendedModelId).not.toBe("claude-fable-5-2");

    // What a naive tool would claim: cache savings on the model being dropped.
    const fable = getModel("claude-fable-5-2");
    const naiveCaching =
      costOnModel(fable, line.requestsPerMonth, line) -
      costOnModel(fable, line.requestsPerMonth, line, { caching: true });

    // What the engine should claim: cache savings on the models that serve traffic.
    const target = getModel(result.recommendedModelId);
    const small = result.routing.smallModelId
      ? getModel(result.routing.smallModelId)
      : null;
    const share = result.routing.share;
    const served = small
      ? [
          { m: target, r: line.requestsPerMonth * (1 - share) },
          { m: small, r: line.requestsPerMonth * share },
        ]
      : [{ m: target, r: line.requestsPerMonth }];
    const expectedCaching = served.reduce(
      (s, { m, r }) =>
        s +
        costOnModel(m, r, line) -
        costOnModel(m, r, line, { caching: true }),
      0,
    );

    expect(result.levers.caching).toBeCloseTo(expectedCaching, 6);
    expect(result.levers.caching).toBeLessThan(naiveCaching);
    // And total savings can never exceed the starting bill.
    expect(result.totalMonthlySavings).toBeLessThan(result.baselineMonthly);
    expect(result.optimisedMonthly).toBeGreaterThan(0);
  });

  it("skips caching when the repeated prefix is below the minimum size", () => {
    const result = analyseLine(
      makeLine({
        modelId: "claude-sonnet-5-5",
        inputTokens: 1_000,
        repeatedPrefixShare: 0.5, // 500 tokens
      }),
    );
    expect(result.levers.caching).toBe(0);
  });

  it("gives no batch savings on providers without a batch discount", () => {
    const result = analyseLine(
      makeLine({
        modelId: "mistral-5-nano",
        quality: "cheapest",
        inputTokens: 1_000,
        outputTokens: 500,
        batchableShare: 1,
      }),
    );
    expect(result.recommendedModelId).toBe("mistral-5-nano");
    expect(result.levers.batch).toBe(0);
  });

  it("applies the 20% committed discount to spend remaining after other levers", () => {
    const result = analyseLine(makeLine({ batchableShare: 0.3 }));
    const beforeCommit = result.optimisedMonthly / (1 - COMMITTED_DISCOUNT);
    expect(result.levers.committed).toBeCloseTo(
      beforeCommit * COMMITTED_DISCOUNT,
      6,
    );
  });
});

describe("cost engine: caching hit rate", () => {
  it("is near zero at tiny volume and capped at high volume", () => {
    expect(cacheHitRate(0)).toBe(0);
    expect(cacheHitRate(100)).toBeLessThan(0.02);
    expect(cacheHitRate(10_000_000)).toBe(0.95);
  });
});

describe("cost engine: options and verdicts", () => {
  it("lists at most three options, cheapest first, all meeting the quality bar", () => {
    const line = makeLine({ modelId: "claude-fable-5-2", quality: "good-enough" });
    const { options } = analyseLine(line);
    expect(options.length).toBeLessThanOrEqual(3);
    for (let i = 1; i < options.length; i++) {
      expect(options[i].monthlyCost).toBeGreaterThanOrEqual(
        options[i - 1].monthlyCost,
      );
    }
    for (const o of options) expect(o.tier).toBeLessThanOrEqual(2);
  });

  it("reports low savings honestly for a tiny, already-cheap workload", () => {
    const result = analyseWorkload([
      makeLine({
        modelId: "gpt-6-luna",
        quality: "cheapest",
        requestsPerMonth: 1_000,
        inputTokens: 500,
        outputTokens: 100,
      }),
    ]);
    expect(result.monthlySavings).toBeLessThan(50);
    expect(result.verdict).toBe("low-savings");
  });

  it("flags high savings on a large frontier-model workload", () => {
    const result = analyseWorkload([
      makeLine({
        modelId: "claude-fable-5-2",
        requestsPerMonth: 500_000,
        inputTokens: 3_000,
        outputTokens: 600,
        task: "classification",
        quality: "cheapest",
      }),
    ]);
    expect(result.monthlySavings).toBeGreaterThan(1000);
    expect(result.verdict).toBe("high-savings");
    expect(result.annualSavings).toBeCloseTo(result.monthlySavings * 12, 6);
  });
});

describe("price book integrity", () => {
  it("has unique ids and cache prices no higher than list input for reads", () => {
    const ids = new Set(MODELS.map((m) => m.id));
    expect(ids.size).toBe(MODELS.length);
    for (const m of MODELS) {
      expect(m.inputPerM).toBeGreaterThan(0);
      expect(m.outputPerM).toBeGreaterThan(0);
      if (m.cache) expect(m.cache.readPerM).toBeLessThan(m.inputPerM);
      expect(m.batchMultiplier).toBeGreaterThan(0);
      expect(m.batchMultiplier).toBeLessThanOrEqual(1);
    }
  });
});
