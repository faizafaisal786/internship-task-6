"use client";

import type { AnalysisResult } from "@/lib/types";
import { ScoreRing } from "./ScoreRing";

interface ResultsPanelProps {
  result: AnalysisResult;
  fileName: string;
  onDownload: () => void;
  onReset: () => void;
}

export function ResultsPanel({
  result,
  fileName,
  onDownload,
  onReset,
}: ResultsPanelProps) {
  return (
    <div className="animate-fade-in space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-white">Analysis Results</h2>
          <p className="text-sm text-zinc-500">{fileName}</p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onDownload}
            className="rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-white transition hover:bg-white/10"
          >
            Download Report
          </button>
          <button
            type="button"
            onClick={onReset}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-500"
          >
            Analyze Another
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[auto_1fr]">
        <div className="flex flex-col items-center justify-center rounded-2xl border border-white/5 bg-white/[0.02] p-8">
          <ScoreRing score={result.overallScore} />
          <p className="mt-4 max-w-xs text-center text-sm text-zinc-400">
            {result.summary}
          </p>
          <div className="mt-3 flex flex-wrap justify-center gap-2 text-xs">
            <span className="rounded-full bg-white/5 px-2 py-1 text-zinc-400">
              {result.wordCount} words
            </span>
            <span
              className={`rounded-full px-2 py-1 ${
                result.analyzedWith === "ai"
                  ? "bg-emerald-500/10 text-emerald-400"
                  : "bg-indigo-500/10 text-indigo-400"
              }`}
            >
              {result.analyzedWith === "ai" ? "AI Powered" : "Smart Analyzer"}
            </span>
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-sm font-medium uppercase tracking-wider text-zinc-500">
            Category Breakdown
          </h3>
          {result.categories.map((cat, i) => (
            <div
              key={cat.name}
              className="animate-slide-up rounded-xl border border-white/5 bg-white/[0.02] p-4"
              style={{ animationDelay: `${i * 80}ms` }}
            >
              <div className="mb-2 flex justify-between text-sm">
                <span className="font-medium text-white">{cat.name}</span>
                <span className="tabular-nums text-zinc-400">
                  {cat.score}/{cat.maxScore}
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-white/5">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-700"
                  style={{ width: `${cat.score}%` }}
                />
              </div>
              <p className="mt-2 text-xs text-zinc-500">{cat.feedback}</p>
            </div>
          ))}
        </div>
      </div>

      {result.jobMatch && (
        <div className="animate-fade-in rounded-2xl border border-indigo-500/20 bg-indigo-500/5 p-6 shadow-lg shadow-indigo-500/5">
          <div className="flex flex-col gap-6 md:flex-row md:items-center">
            <div className="flex flex-col items-center gap-2 border-indigo-500/10 md:border-r md:pr-8">
              <span className="text-sm font-medium text-indigo-300">Job Match Score</span>
              <div className="relative flex h-24 w-24 items-center justify-center rounded-full border-4 border-white/5">
                <svg className="absolute h-full w-full -rotate-90">
                  <circle
                    cx="48"
                    cy="48"
                    r="44"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="4"
                    strokeDasharray={276}
                    strokeDashoffset={276 - (result.jobMatch.score / 100) * 276}
                    className="text-indigo-500 transition-all duration-1000"
                  />
                </svg>
                <span className="text-2xl font-bold text-white">{result.jobMatch.score}%</span>
              </div>
            </div>
            <div className="flex-1 space-y-3">
              <h3 className="text-lg font-semibold text-white">Role Compatibility</h3>
              <p className="text-sm leading-relaxed text-zinc-300">{result.jobMatch.feedback}</p>
              {result.jobMatch.missingKeywords.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {result.jobMatch.missingKeywords.map((kw) => (
                    <span
                      key={kw}
                      className="rounded-lg bg-indigo-500/10 px-2 py-1 text-xs font-medium text-indigo-300 border border-indigo-500/20"
                    >
                      Missing: {kw}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-6">
          <h3 className="mb-3 flex items-center gap-2 font-semibold text-emerald-400">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            Strengths
          </h3>
          <ul className="space-y-2">
            {result.strengths.map((s, i) => (
              <li key={i} className="flex gap-2 text-sm text-zinc-300">
                <span className="text-emerald-500">•</span>
                {s}
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-amber-500/20 bg-amber-500/5 p-6">
          <h3 className="mb-3 flex items-center gap-2 font-semibold text-amber-400">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            Suggestions
          </h3>
          <ul className="space-y-2">
            {result.suggestions.map((s, i) => (
              <li key={i} className="flex gap-2 text-sm text-zinc-300">
                <span className="text-amber-500">{i + 1}.</span>
                {s}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
