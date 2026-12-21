
"use client";

import React, { useEffect, useId, useState } from "react";
import { MODELS } from "../lib/engine/models";
import { analyseWorkload } from "../lib/engine/engine";
import type {
  Provider,
  TaskType,
  QualityRequirement,
  WorkloadLine,
  WorkloadResult,
} from "../lib/engine/types";

const STORAGE_KEY = "tokentrim-workloads-v1";

const providers: { id: Provider; name: string }[] = [
  { id: "openai", name: "OpenAI" },
  { id: "anthropic", name: "Anthropic" },
  { id: "google", name: "Google" },
  { id: "mistral", name: "Mistral" },
  { id: "deepseek", name: "DeepSeek" },
  { id: "groq", name: "Groq" },
];

const tasks: { id: TaskType; name: string }[] = [
  { id: "chat", name: "Chat" },
  { id: "classification", name: "Classification" },
  { id: "summarisation", name: "Summarisation" },
  { id: "code", name: "Code" },
  { id: "rag", name: "RAG" },
  { id: "agentic", name: "Agentic" },
];

const qualityOptions: { id: QualityRequirement; name: string }[] = [
  { id: "frontier", name: "Must stay frontier" },
  { id: "good-enough", name: "Good enough is fine" },
  { id: "cheapest", name: "Cheapest that works" },
];

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-indigo-500";

const money = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);

function createEmptyWorkload(): WorkloadLine {
  return {
    id: "",
    label: "Customer support chatbot",
    modelId: "gpt-6.2-sol",
    requestsPerMonth: 100000,
    inputTokens: 1000,
    outputTokens: 500,
    task: "chat",
    quality: "good-enough",
    repeatedPrefixShare: 0,
    batchableShare: 0,
  };
}

function isValidSavedWorkloads(value: unknown): value is WorkloadLine[] {
  if (!Array.isArray(value)) return false;

  return value.every(
    (item) =>
      item &&
      typeof item.id === "string" &&
      typeof item.label === "string" &&
      typeof item.modelId === "string" &&
      MODELS.some((model) => model.id === item.modelId) &&
      typeof item.requestsPerMonth === "number" &&
      Number.isFinite(item.requestsPerMonth) &&
      item.requestsPerMonth >= 0 &&
      typeof item.inputTokens === "number" &&
      Number.isFinite(item.inputTokens) &&
      item.inputTokens >= 0 &&
      typeof item.outputTokens === "number" &&
      Number.isFinite(item.outputTokens) &&
      item.outputTokens >= 0 &&
      typeof item.repeatedPrefixShare === "number" &&
      Number.isFinite(item.repeatedPrefixShare) &&
      item.repeatedPrefixShare >= 0 &&
      item.repeatedPrefixShare <= 1 &&
      typeof item.batchableShare === "number" &&
      Number.isFinite(item.batchableShare) &&
      item.batchableShare >= 0 &&
      item.batchableShare <= 1 &&
      tasks.some((task) => task.id === item.task) &&
      qualityOptions.some((quality) => quality.id === item.quality),
  );
}

export default function Home() {
  const [workloads, setWorkloads] = useState<WorkloadLine[]>([]);
  const [draft, setDraft] = useState<WorkloadLine>(createEmptyWorkload());
  const [editingId, setEditingId] = useState<string | null>(null);
  const [result, setResult] = useState<WorkloadResult | null>(null);
  const [error, setError] = useState("");
  const [intakeDescription, setIntakeDescription] = useState("");
  const [intakeLoading, setIntakeLoading] = useState(false);
  const [intakeError, setIntakeError] = useState("");
  const [loaded, setLoaded] = useState(false);

  // Restore saved workloads after the component mounts.
  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);

        if (saved) {
          const parsed: unknown = JSON.parse(saved);

          if (isValidSavedWorkloads(parsed)) {
            setWorkloads(parsed);
          }
        }
      } catch {
        console.warn("Could not restore saved workloads.");
      }

      setLoaded(true);
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, []);

  // Persist workload changes in the browser.
  useEffect(() => {
    if (!loaded) return;

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(workloads));
    } catch {
      console.warn("Could not save workloads in this browser.");
    }
  }, [workloads, loaded]);

  const provider =
    MODELS.find((model) => model.id === draft.modelId)?.provider ?? "openai";

  const availableModels = MODELS.filter(
    (model) => model.provider === provider,
  );

  function updateDraft<K extends keyof WorkloadLine>(
    key: K,
    value: WorkloadLine[K],
  ) {
    setDraft((previous) => ({ ...previous, [key]: value }));
    setResult(null);
    setError("");
  }

  function handleProviderChange(nextProvider: Provider) {
    const firstModel = MODELS.find(
      (model) => model.provider === nextProvider,
    );

    if (firstModel) {
      updateDraft("modelId", firstModel.id);
    }
  }

  function resetDraft() {
    setDraft(createEmptyWorkload());
    setEditingId(null);
    setError("");
  }

  async function handleAiIntake() {
    if (!intakeDescription.trim()) {
      setIntakeError("Describe your AI workload first.");
      return;
    }

    setIntakeLoading(true);
    setIntakeError("");

    try {
      const response = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description: intakeDescription }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error ?? "Could not analyse this description.");
      }

      setDraft({
        ...data.workload,
        id: editingId ?? "",
      });
      setResult(null);
      setError("");
    } catch (err) {
      setIntakeError(
        err instanceof Error ? err.message : "AI intake failed. Please try again.",
      );
    } finally {
      setIntakeLoading(false);
    }
  }

  function handleSaveWorkload() {
    const values = [
      draft.requestsPerMonth,
      draft.inputTokens,
      draft.outputTokens,
      draft.repeatedPrefixShare,
      draft.batchableShare,
    ];

    if (
      values.some(
        (value) => !Number.isFinite(value) || value < 0,
      )
    ) {
      setError("Please enter valid, non-negative numbers.");
      return;
    }

    if (
      draft.repeatedPrefixShare > 1 ||
      draft.batchableShare > 1
    ) {
      setError("Percentages must be between 0 and 100.");
      return;
    }

    if (!MODELS.some((model) => model.id === draft.modelId)) {
      setError("Please select a valid model.");
      return;
    }

    const workloadLabel = (draft.label ?? "").trim();

    if (!workloadLabel) {
      setError("Please enter a workload name.");
      return;
    }

    const savedWorkload: WorkloadLine = {
      ...draft,
      id: editingId ?? crypto.randomUUID(),
      label: workloadLabel,
    };

    if (editingId) {
      setWorkloads((previous) =>
        previous.map((item) =>
          item.id === editingId ? savedWorkload : item,
        ),
      );
    } else {
      setWorkloads((previous) => [...previous, savedWorkload]);
    }

    resetDraft();
    setResult(null);
  }

  function handleEdit(workload: WorkloadLine) {
    setDraft({ ...workload });
    setEditingId(workload.id);
    setResult(null);
    setError("");
  }

  function handleRemove(id: string) {
    setWorkloads((previous) =>
      previous.filter((item) => item.id !== id),
    );

    if (editingId === id) {
      resetDraft();
    }

    setResult(null);
  }

  function handleAnalyze() {
    if (workloads.length === 0) {
      setError("Add at least one workload before analyzing.");
      return;
    }

    try {
      const analysis = analyseWorkload(workloads);
      setResult(analysis);
      setError("");
    } catch {
      setError("Unable to analyze workloads. Please check your inputs.");
      setResult(null);
    }
  }

  return (
    <main id="overview" className="min-h-screen bg-[#f7f8fc] text-slate-900">
      <div className="flex min-h-screen">
        <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white p-6 md:flex md:flex-col">
          <div className="mb-10 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-lg font-bold text-white">
              T
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">tokentrim</h1>
              <p className="text-xs text-slate-600">LLM Cost Optimizer</p>
            </div>
          </div>

          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-600">
            Workspace
          </p>

          <nav className="space-y-2">
            <button
              type="button"
              onClick={() => document.getElementById("overview")?.scrollIntoView({ behavior: "smooth" })}
              className="w-full rounded-xl bg-indigo-50 px-4 py-3 text-left font-semibold text-indigo-700 transition hover:bg-indigo-100"
            >
              Overview
            </button>
            <button
              type="button"
              onClick={() => document.getElementById("workloads")?.scrollIntoView({ behavior: "smooth" })}
              className="w-full rounded-xl px-4 py-3 text-left text-slate-600 transition hover:bg-slate-50"
            >
              Workloads
            </button>
            <button
              type="button"
              onClick={() => document.getElementById("optimization")?.scrollIntoView({ behavior: "smooth" })}
              className="w-full rounded-xl px-4 py-3 text-left text-slate-600 transition hover:bg-slate-50"
            >
              Optimization
            </button>
            <button
              type="button"
              onClick={() => window.alert("Public shared reports are not available in this version yet.")}
              className="w-full rounded-xl px-4 py-3 text-left text-slate-600 transition hover:bg-slate-50"
            >
              Shared reports
            </button>
          </nav>

          <div className="mt-auto rounded-2xl bg-slate-50 p-4">
            <p className="text-sm font-semibold">Need help?</p>
            <p className="mt-1 text-xs leading-5 text-slate-600">
              Find the right model strategy for your AI workloads.
            </p>
          </div>
        </aside>

        <section className="min-w-0 flex-1">
          <header className="flex items-center justify-between border-b border-slate-200 bg-white px-6 py-5">
            <div>
              <p className="text-sm text-slate-600">Workspace / Overview</p>
              <h2 className="mt-1 text-xl font-bold">Cost overview</h2>
            </div>
            <div className="rounded-full border border-slate-200 px-4 py-2 text-sm font-medium">
              Free workspace
            </div>
          </header>

          <div className="mx-auto max-w-6xl space-y-7 p-6 lg:p-10">
            <div>
              <p className="text-sm font-medium text-indigo-600">
                INTELLIGENT AI SPEND MANAGEMENT
              </p>
              <h1 className="mt-2 text-3xl font-bold tracking-tight">
                Make every token count.
              </h1>
              <p className="mt-2 max-w-2xl text-slate-600">
                Understand your LLM spending and discover smarter ways to
                reduce costs without compromising quality.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <StatCard
                title="Current monthly spend"
                value={result ? money(result.baselineMonthly) : "--"}
              />
              <StatCard
                title="Potential monthly savings"
                value={result ? money(result.monthlySavings) : "--"}
              />
              <StatCard
                title="Annual savings opportunity"
                value={result ? money(result.annualSavings) : "--"}
              />
            </div>

            <div id="workloads" className="scroll-mt-8 grid gap-6 lg:grid-cols-[1.4fr_0.8fr]">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="mb-6">
                 <h2 className="text-lg font-bold">
                {editingId ? "Edit workload" : "Add a workload"}
                 </h2>
                  <p className="mt-1 text-sm text-slate-600">
                    Configure each AI workload separately, then optimize them
                    together.
                  </p>
                </div>

                <div className="mb-6 rounded-xl border border-indigo-200 bg-indigo-50/60 p-5">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">?</span>
                    <h3 className="font-semibold text-slate-900">Describe your workload with AI</h3>
                  </div>
                  <p className="mt-1 text-sm text-slate-600">
                    Explain what your AI application does. Gemini will suggest workload settings for you to review.
                  </p>
                  <textarea
                    value={intakeDescription}
                    onChange={(e) => {
                      setIntakeDescription(e.target.value);
                      setIntakeError("");
                    }}
                    maxLength={2000}
                    rows={3}
                    placeholder="Example: Customer support chatbot with 100,000 monthly requests, 1,000 input tokens and 500 output tokens per request."
                    className={`${inputClass} mt-3 resize-y`}
                  />
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs text-slate-500">
                      {intakeDescription.length}/2000 characters
                    </span>
                    <button
                      type="button"
                      onClick={handleAiIntake}
                      disabled={intakeLoading || !intakeDescription.trim()}
                      className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                    >
                      {intakeLoading ? "Analysing..." : "? Generate with AI"}
                    </button>
                  </div>
                  {intakeError && (
                    <p role="alert" className="mt-3 text-sm text-red-600">
                      {intakeError}
                    </p>
                  )}
                </div>

                <div className="space-y-5">
                  <Field label="Workload name">
                    <input
                      value={draft.label ?? ""}
                      onChange={(e) => updateDraft("label", e.target.value)}
                      placeholder="e.g. Customer support chatbot"
                      className={inputClass}
                    />
                  </Field>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Provider">
                      <select
                        value={provider}
                        onChange={(e) =>
                          handleProviderChange(e.target.value as Provider)
                        }
                        className={inputClass}
                      >
                        {providers.map((item) => (
                          <option key={item.id} value={item.id}>
                            {item.name}
                          </option>
                        ))}
                      </select>
                    </Field>

                    <Field label="Model">
                      <select
                        value={draft.modelId}
                        onChange={(e) =>
                          updateDraft("modelId", e.target.value)
                        }
                        className={inputClass}
                      >
                        {availableModels.map((item) => (
                          <option key={item.id} value={item.id}>
                            {item.name}
                          </option>
                        ))}
                      </select>
                    </Field>
                  </div>

                  <Field label="Monthly requests">
                    <input
                      type="number"
                      min="0"
                      value={draft.requestsPerMonth}
                      onChange={(e) =>
                        updateDraft("requestsPerMonth", Number(e.target.value))
                      }
                      className={inputClass}
                    />
                  </Field>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Average input tokens">
                      <input
                        type="number"
                        min="0"
                        value={draft.inputTokens}
                        onChange={(e) =>
                          updateDraft("inputTokens", Number(e.target.value))
                        }
                        className={inputClass}
                      />
                    </Field>

                    <Field label="Average output tokens">
                      <input
                        type="number"
                        min="0"
                        value={draft.outputTokens}
                        onChange={(e) =>
                          updateDraft("outputTokens", Number(e.target.value))
                        }
                        className={inputClass}
                      />
                    </Field>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Workload type">
                      <select
                        value={draft.task}
                        onChange={(e) =>
                          updateDraft("task", e.target.value as TaskType)
                        }
                        className={inputClass}
                      >
                        {tasks.map((item) => (
                          <option key={item.id} value={item.id}>
                            {item.name}
                          </option>
                        ))}
                      </select>
                    </Field>

                    <Field label="Quality requirement">
                      <select
                        value={draft.quality}
                        onChange={(e) =>
                          updateDraft(
                            "quality",
                            e.target.value as QualityRequirement,
                          )
                        }
                        className={inputClass}
                      >
                        {qualityOptions.map((item) => (
                          <option key={item.id} value={item.id}>
                            {item.name}
                          </option>
                        ))}
                      </select>
                    </Field>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Repeated input prefix (%)">
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={draft.repeatedPrefixShare * 100}
                        onChange={(e) =>
                          updateDraft(
                            "repeatedPrefixShare",
                            Number(e.target.value) / 100,
                          )
                        }
                        className={inputClass}
                      />
                    </Field>

                    <Field label="Batchable requests (%)">
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={draft.batchableShare * 100}
                        onChange={(e) =>
                          updateDraft(
                            "batchableShare",
                            Number(e.target.value) / 100,
                          )
                        }
                        className={inputClass}
                      />
                    </Field>
                  </div>

                  <p className="text-xs leading-5 text-slate-600">
                    Enter the estimated share of repeated input prefixes and
                    requests that can wait up to 24 hours.
                  </p>

                  {error && (
                    <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
                      {error}
                    </p>
                  )}

                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={handleSaveWorkload}
                      className="flex-1 rounded-xl bg-indigo-600 px-5 py-3.5 font-semibold text-white transition hover:bg-indigo-700"
                    >
                      {editingId ? "Save changes" : "Add workload"}
                    </button>

                    {editingId && (
                      <button
                        type="button"
                        onClick={resetDraft}
                        className="rounded-xl border border-slate-200 px-5 py-3.5 font-semibold text-slate-600 hover:bg-slate-50"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="space-y-5">
                <div className="rounded-2xl bg-indigo-600 p-6 text-white shadow-sm">
                  <p className="text-sm font-medium text-indigo-50">
                    Optimization insight
                  </p>
                  <h3 className="mt-3 text-2xl font-bold">
                    {result
                      ? result.verdict === "high-savings"
                        ? "Strong savings opportunity"
                        : result.verdict === "moderate"
                          ? "Optimization opportunities found"
                          : "Already cost-efficient"
                      : "Spend smarter."}
                  </h3>
                  <p className="mt-3 text-sm leading-6 text-indigo-50">
                    {result
                      ? `${result.lines.length} workloads analyzed. ${result.lines[0]?.reason ?? ""}`
                      : "Compare model tiers, intelligent routing, caching, and batch processing to identify cost-saving opportunities."}
                  </p>
                  <div className="mt-6 rounded-xl bg-white/10 p-4">
                    <p className="text-xs text-indigo-50">
                      Saved workloads
                    </p>
                    <p className="mt-1 text-2xl font-bold">
                      {workloads.length}
                    </p>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="font-bold">Your workloads</h3>
                    <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                      {workloads.length} saved
                    </span>
                  </div>

                  {workloads.length === 0 ? (
                    <p className="mt-4 text-sm leading-6 text-slate-600">
                      No workloads added yet. Complete the form and select
                      Add workload to get started.
                    </p>
                  ) : (
                    <div className="mt-4 space-y-3">
                      {workloads.map((workload) => (
                        <div
                          key={workload.id}
                          className="rounded-xl border border-slate-200 p-4"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <p className="font-semibold">
                                {workload.label}
                              </p>
                              <p className="mt-1 text-xs text-slate-600">
                                {MODELS.find(
                                  (item) => item.id === workload.modelId,
                                )?.name ?? workload.modelId}
                              </p>
                              <p className="mt-1 text-xs text-slate-600">
                                {workload.requestsPerMonth.toLocaleString()}{" "}
                                requests/month
                              </p>
                            </div>

                            <div className="flex shrink-0 gap-2">
                              <button
                                type="button"
                                onClick={() => handleEdit(workload)}
                                className="text-xs font-semibold text-indigo-600 hover:text-indigo-800"
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => handleRemove(workload.id)}
                                className="text-xs font-semibold text-red-600 hover:text-red-800"
                              >
                                Remove
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  <div id="optimization" className="scroll-mt-8">
                    <button
                      type="button"
                      onClick={handleAnalyze}
                      disabled={workloads.length === 0}
                      className="mt-5 w-full rounded-xl bg-slate-900 px-5 py-3.5 font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Analyze all workloads
                    </button>

                    <p className="mt-3 text-xs leading-5 text-slate-600">
                      Workloads are saved automatically in this browser.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {result && <Results result={result} />}

            <p className="pb-4 text-center text-xs text-slate-600">
              Tokentrim - LLM cost intelligence
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}

function Results({ result }: { result: WorkloadResult }) {
  return (
    <section className="space-y-5">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="text-lg font-bold">Optimization results</h3>
        <p className="mt-1 text-sm text-slate-600">
          Combined estimates for {result.lines.length} workloads, based on the
          current model catalog.
        </p>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl bg-slate-50 p-4">
            <p className="text-sm text-slate-600">Current monthly spend</p>
            <p className="mt-2 text-2xl font-bold">
              {money(result.baselineMonthly)}
            </p>
          </div>

          <div className="rounded-xl bg-indigo-50 p-4">
            <p className="text-sm text-indigo-600">Optimized monthly spend</p>
            <p className="mt-2 text-2xl font-bold text-indigo-700">
              {money(result.optimisedMonthly)}
            </p>
          </div>

          <div className="rounded-xl bg-emerald-50 p-4">
            <p className="text-sm text-emerald-700">Monthly savings</p>
            <p className="mt-2 text-2xl font-bold text-emerald-800">
              {money(result.monthlySavings)}
            </p>
          </div>
        </div>

        <div className="mt-8">
          <h4 className="mb-4 font-semibold">Workload recommendations</h4>

          <div className="space-y-4">
            {result.lines.map((line, index) => (
              <div
                key={line.lineId}
                className="rounded-xl border border-slate-200 p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-indigo-600">
                      Workload {index + 1}
                    </p>
                    <h5 className="mt-1 text-lg font-bold">
                      {line.label || `Workload ${index + 1}`}
                    </h5>
                  </div>

                  <span className="rounded-full bg-indigo-50 px-3 py-1 text-sm font-semibold text-indigo-700">
                    {money(line.optimisedMonthly)} / month
                  </span>
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <div>
                    <p className="text-xs text-slate-600">Current model</p>
                    <p className="mt-1 font-medium">
                      {MODELS.find(
                        (item) => item.id === line.currentModelId,
                      )?.name ?? line.currentModelId}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-600">
                      Recommended model
                    </p>
                    <p className="mt-1 font-semibold text-indigo-700">
                      {MODELS.find(
                        (item) => item.id === line.recommendedModelId,
                      )?.name ?? line.recommendedModelId}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-5 text-sm">
                  <p>
                    <span className="text-slate-600">Current cost: </span>
                    <span className="font-semibold">
                      {money(line.baselineMonthly)}
                    </span>
                  </p>
                  <p>
                    <span className="text-slate-600">Monthly savings: </span>
                    <span className="font-semibold text-emerald-700">
                      {money(line.totalMonthlySavings)}
                    </span>
                  </p>
                </div>

                <p className="mt-4 text-sm leading-6 text-slate-600">
                  {line.reason}
                </p>

                {line.options.length > 0 && (
                  <div className="mt-5 border-t border-slate-100 pt-4">
                    <h6 className="mb-3 text-sm font-semibold">
                      Alternative model options
                    </h6>

                    <div className="space-y-3">
                      {line.options.map((option) => (
                        <div
                          key={option.modelId}
                          className="flex flex-wrap items-center justify-between gap-3"
                        >
                          <div>
                            <p className="text-sm font-medium">
                              {MODELS.find(
                                (item) => item.id === option.modelId,
                              )?.name ?? option.modelId}
                            </p>
                            <p className="text-xs text-slate-600">
                              {option.tradeoff}
                            </p>
                          </div>

                          <div className="text-right">
                            <p className="text-sm font-semibold">
                              {money(option.monthlyCost)}
                            </p>
                            <p className="text-xs text-slate-600">
                              {money(option.savingsVsCurrent)} savings
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="mt-8 border-t border-slate-100 pt-6">
          <h4 className="mb-4 font-semibold">
            Combined savings by optimization lever
          </h4>

          <div className="space-y-3">
            {(
              [
                ["downgrade", "Model downgrade"],
                ["routing", "Intelligent routing"],
                ["caching", "Prompt caching"],
                ["batch", "Batch processing"],
                ["committed", "Committed capacity"],
              ] as const
            ).map(([key, label]) => (
              <div
                key={key}
                className="flex items-center justify-between gap-3 text-sm"
              >
                <span className="text-slate-600">{label}</span>
                <span className="font-semibold">
                  {money(result.levers[key])}
                </span>
              </div>
            ))}
          </div>
        </div>

        <p className="mt-6 rounded-xl bg-amber-50 p-3 text-xs leading-5 text-amber-800">
          Estimate assumptions: the engine applies a 20% committed-capacity
          discount. Actual savings depend on provider eligibility, workload
          quality, cache behaviour, and batch availability. Validate these
          assumptions before making purchasing decisions.
        </p>
      </div>
    </section>
  );
}


function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  const id = useId();

  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-semibold">
        {label}
      </label>
      {React.cloneElement(children as React.ReactElement<{ id?: string }>, {
        id,
      })}
    </div>
  );
}

function StatCard({
  title,
  value,
}: {
  title: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-sm text-slate-600">{title}</p>
      <p className="mt-3 text-2xl font-bold">{value}</p>
    </div>
  );
}
