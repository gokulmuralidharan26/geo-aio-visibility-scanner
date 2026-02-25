"use client";

import { useState } from "react";
import type { QueryItem } from "@/lib/scanTypes";

const INTENT_OPTIONS: QueryItem["intent"][] = [
  "Discovery",
  "Comparison",
  "Problem",
  "Routine",
  "Other",
];

const INTENT_COLORS: Record<QueryItem["intent"], string> = {
  Discovery: "bg-blue-50 text-blue-700 border-blue-200",
  Comparison: "bg-amber-50 text-amber-700 border-amber-200",
  Problem: "bg-rose-50 text-rose-700 border-rose-200",
  Routine: "bg-teal-50 text-teal-700 border-teal-200",
  Other: "bg-slate-50 text-slate-600 border-slate-200",
};

const EXAMPLE_QUERIES = [
  { text: "What's the best moisturizer for sensitive, acne-prone skin?", intent: "Discovery" as const },
  { text: "Is Tatcha better than La Mer for anti-aging?", intent: "Comparison" as const },
  { text: "How do I get rid of dark spots naturally?", intent: "Problem" as const },
  { text: "What should a morning skincare routine for dry skin look like?", intent: "Routine" as const },
  { text: "Best vitamin C serum for brightening under $50", intent: "Discovery" as const },
];

type Props = {
  queries: QueryItem[];
  onChange: (queries: QueryItem[]) => void;
};

function generateId() {
  return `q_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

export default function QuerySetCard({ queries, onChange }: Props) {
  const [newText, setNewText] = useState("");
  const [newIntent, setNewIntent] = useState<QueryItem["intent"]>("Discovery");
  const [tagInput, setTagInput] = useState("");

  function addQuery() {
    if (!newText.trim()) return;
    const tags = tagInput
      .split(",")
      .map((t) => t.trim().toLowerCase().replace(/\s+/g, "-"))
      .filter(Boolean);

    onChange([
      ...queries,
      { id: generateId(), text: newText.trim(), intent: newIntent, tags },
    ]);
    setNewText("");
    setTagInput("");
  }

  function removeQuery(id: string) {
    onChange(queries.filter((q) => q.id !== id));
  }

  function addExample(example: { text: string; intent: QueryItem["intent"] }) {
    onChange([
      ...queries,
      { id: generateId(), text: example.text, intent: example.intent, tags: [] },
    ]);
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      addQuery();
    }
  }

  return (
    <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center flex-shrink-0">
          <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <div className="flex-1">
          <h2 className="text-base font-semibold text-slate-900">Consumer Queries</h2>
          <p className="text-xs text-slate-500">Questions AI assistants will be asked about your category</p>
        </div>
        <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full">
          {queries.length} {queries.length === 1 ? "query" : "queries"}
        </span>
      </div>

      {/* Add query form */}
      <div className="space-y-3 p-4 bg-slate-50 rounded-xl border border-slate-100">
        <textarea
          placeholder="Type a consumer question… (press Enter to add)"
          value={newText}
          onChange={(e) => setNewText(e.target.value)}
          onKeyDown={handleKeyDown}
          rows={2}
          className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent placeholder:text-slate-400 resize-none transition"
        />
        <div className="flex flex-wrap gap-3">
          <div className="flex items-center gap-2 flex-1 min-w-[200px]">
            <label className="text-xs font-medium text-slate-600 whitespace-nowrap">Intent:</label>
            <div className="flex flex-wrap gap-1.5">
              {INTENT_OPTIONS.map((intent) => (
                <button
                  key={intent}
                  type="button"
                  onClick={() => setNewIntent(intent)}
                  className={`px-2.5 py-1 rounded-full text-xs font-medium border transition ${
                    newIntent === intent
                      ? INTENT_COLORS[intent] + " ring-1 ring-offset-1 ring-current"
                      : "bg-white text-slate-500 border-slate-200 hover:border-slate-300"
                  }`}
                >
                  {intent}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="text"
              placeholder="Tags (comma-separated)"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              className="px-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 placeholder:text-slate-400 w-44"
            />
            <button
              type="button"
              onClick={addQuery}
              disabled={!newText.trim()}
              className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-medium rounded-lg transition"
            >
              Add
            </button>
          </div>
        </div>
      </div>

      {/* Query list */}
      {queries.length > 0 ? (
        <div className="space-y-2">
          {queries.map((q, i) => (
            <div
              key={q.id}
              className="group flex items-start gap-3 p-3 rounded-xl border border-slate-100 hover:border-slate-200 hover:bg-slate-50/50 transition"
            >
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-slate-100 text-slate-500 text-xs font-semibold flex items-center justify-center mt-0.5">
                {i + 1}
              </span>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-slate-800 leading-snug">{q.text}</p>
                <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium border ${INTENT_COLORS[q.intent]}`}>
                    {q.intent}
                  </span>
                  {q.tags.map((tag) => (
                    <span key={tag} className="px-2 py-0.5 rounded-full text-xs bg-slate-100 text-slate-500">
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
              <button
                type="button"
                onClick={() => removeQuery(q.id)}
                className="flex-shrink-0 opacity-0 group-hover:opacity-100 p-1 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition"
                aria-label="Remove query"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="py-6 text-center">
          <p className="text-sm text-slate-400 mb-4">No queries yet. Add yours above or try an example:</p>
          <div className="flex flex-col gap-2 max-w-lg mx-auto">
            {EXAMPLE_QUERIES.slice(0, 3).map((ex, i) => (
              <button
                key={i}
                type="button"
                onClick={() => addExample(ex)}
                className="text-left px-3 py-2 rounded-lg border border-dashed border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/50 text-xs text-slate-600 hover:text-indigo-700 transition"
              >
                <span className={`inline-block px-1.5 py-0.5 rounded text-xs mr-2 font-medium border ${INTENT_COLORS[ex.intent]}`}>
                  {ex.intent}
                </span>
                {ex.text}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
