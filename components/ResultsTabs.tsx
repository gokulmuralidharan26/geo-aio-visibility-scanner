"use client";

import { useState } from "react";
import type { ScanResponse, PlaybookItem, PlaybookImpact, PlaybookItemCategory } from "@/lib/scanTypes";

// ─── Helpers ──────────────────────────────────────────────────────────────────

const IMPACT_STYLES: Record<PlaybookImpact, string> = {
  High: "bg-rose-50 text-rose-700 border border-rose-200",
  Medium: "bg-amber-50 text-amber-700 border border-amber-200",
  Low: "bg-slate-50 text-slate-600 border border-slate-200",
};

const CATEGORY_STYLES: Record<PlaybookItemCategory, string> = {
  Content: "bg-indigo-50 text-indigo-700 border border-indigo-200",
  Technical: "bg-violet-50 text-violet-700 border border-violet-200",
  "Off-site": "bg-teal-50 text-teal-700 border border-teal-200",
};

function ScoreRing({ score }: { score: number }) {
  const radius = 52;
  const circ = 2 * Math.PI * radius;
  const fill = (score / 100) * circ;
  const color =
    score >= 70 ? "#10b981" : score >= 40 ? "#f59e0b" : "#f43f5e";

  return (
    <svg width="140" height="140" className="transform -rotate-90">
      <circle cx="70" cy="70" r={radius} fill="none" stroke="#f1f5f9" strokeWidth="10" />
      <circle
        cx="70"
        cy="70"
        r={radius}
        fill="none"
        stroke={color}
        strokeWidth="10"
        strokeDasharray={`${fill} ${circ}`}
        strokeLinecap="round"
        style={{ transition: "stroke-dasharray 0.8s ease" }}
      />
      <text
        x="70"
        y="70"
        textAnchor="middle"
        dominantBaseline="middle"
        className="transform rotate-90"
        style={{
          transform: "rotate(90deg)",
          transformOrigin: "70px 70px",
          fontSize: "26px",
          fontWeight: 700,
          fill: color,
        }}
      >
        {score}
      </text>
    </svg>
  );
}

function PlaybookItemCard({ item }: { item: PlaybookItem }) {
  return (
    <div className="p-4 rounded-xl border border-slate-100 hover:border-slate-200 hover:shadow-sm transition space-y-3 bg-white">
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-semibold text-slate-900 leading-snug flex-1">{item.title}</p>
        <div className="flex flex-wrap gap-1.5 flex-shrink-0">
          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${IMPACT_STYLES[item.impact]}`}>
            {item.impact}
          </span>
          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${CATEGORY_STYLES[item.category]}`}>
            {item.category}
          </span>
        </div>
      </div>
      <p className="text-xs text-slate-600 leading-relaxed">{item.description}</p>
      {item.addresses.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {item.addresses.map((addr) => (
            <span key={addr} className="px-2 py-0.5 rounded-full text-xs bg-slate-100 text-slate-500">
              {addr}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Tabs ────────────────────────────────────────────────────────────────────

function OverviewTab({ result }: { result: ScanResponse }) {
  const { visibilitySummary: vs, positioningThemes: pt } = result;
  const pct = vs.visibilityScore;
  const scoreLabel =
    pct >= 70 ? "Strong" : pct >= 40 ? "Moderate" : "Low";
  const scoreLabelColor =
    pct >= 70 ? "text-emerald-600" : pct >= 40 ? "text-amber-600" : "text-rose-600";

  return (
    <div className="space-y-6">
      {/* Score hero */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="md:col-span-1 bg-white border border-slate-200 rounded-2xl p-6 flex flex-col items-center justify-center gap-2 shadow-sm">
          <ScoreRing score={pct} />
          <p className={`text-lg font-bold ${scoreLabelColor}`}>{scoreLabel} Visibility</p>
          <p className="text-xs text-slate-500 text-center">
            Mentioned in <span className="font-semibold text-slate-700">{vs.mentionedCount}</span> of{" "}
            <span className="font-semibold text-slate-700">{vs.totalQueries}</span> queries
          </p>
        </div>

        <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Brand themes */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-indigo-500" />
              <p className="text-xs font-semibold text-slate-700 uppercase tracking-wide">
                How AI describes your brand
              </p>
            </div>
            <ul className="space-y-1.5">
              {pt.brandThemes.map((theme, i) => (
                <li key={i} className="flex items-center gap-2 text-sm text-slate-700">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-300 flex-shrink-0" />
                  {theme}
                </li>
              ))}
            </ul>
          </div>

          {/* Competitor themes */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-rose-400" />
              <p className="text-xs font-semibold text-slate-700 uppercase tracking-wide">
                How AI describes competitors
              </p>
            </div>
            <ul className="space-y-1.5">
              {pt.competitorThemes.map((theme, i) => (
                <li key={i} className="flex items-center gap-2 text-sm text-slate-700">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-300 flex-shrink-0" />
                  {theme}
                </li>
              ))}
            </ul>
          </div>

          {/* Top competitors */}
          <div className="sm:col-span-2 bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-amber-400" />
              <p className="text-xs font-semibold text-slate-700 uppercase tracking-wide">Top Competitors</p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {vs.topCompetitors.slice(0, 6).map((comp, i) => (
                <div
                  key={comp.name}
                  className="flex items-center gap-2 p-2.5 rounded-lg bg-slate-50 border border-slate-100"
                >
                  <span className="w-6 h-6 flex-shrink-0 rounded-full bg-amber-100 text-amber-700 text-xs font-bold flex items-center justify-center">
                    {i + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-slate-800 truncate">{comp.name}</p>
                    <p className="text-xs text-slate-400">{comp.mentionCount} mentions</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ByQueryTab({ result }: { result: ScanResponse }) {
  return (
    <div className="space-y-3">
      {result.queries.map((row, i) => (
        <div
          key={i}
          className="bg-white border border-slate-100 rounded-xl p-4 hover:border-slate-200 hover:shadow-sm transition space-y-3"
        >
          <div className="flex items-start gap-3">
            <span className="flex-shrink-0 w-6 h-6 rounded-full bg-slate-100 text-slate-500 text-xs font-semibold flex items-center justify-center mt-0.5">
              {i + 1}
            </span>
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <p className="text-sm font-medium text-slate-800 flex-1 leading-snug">{row.query}</p>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                    row.result.brandMentioned
                      ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                      : "bg-rose-50 text-rose-700 border border-rose-200"
                  }`}
                >
                  {row.result.brandMentioned
                    ? row.result.brandPosition
                      ? `#${row.result.brandPosition} Mentioned`
                      : "Mentioned"
                    : "Not mentioned"}
                </span>
                {row.intent && (
                  <span className="px-2 py-0.5 rounded-full text-xs border bg-slate-50 text-slate-500 border-slate-200">
                    {row.intent}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">{row.result.answerSummary}</p>
            </div>
          </div>

          {row.result.descriptionOfBrand && (
            <div className="ml-9 px-3 py-2 bg-indigo-50 rounded-lg border border-indigo-100">
              <p className="text-xs text-indigo-600 font-medium mb-0.5">Brand description</p>
              <p className="text-xs text-indigo-800">{row.result.descriptionOfBrand}</p>
            </div>
          )}

          <div className="ml-9 flex flex-wrap items-center gap-2">
            <span className="text-xs text-slate-400 font-medium">Also recommended:</span>
            {row.result.recommendedBrands.map((brand) => (
              <span key={brand} className="px-2 py-0.5 text-xs bg-slate-100 text-slate-600 rounded-full">
                {brand}
              </span>
            ))}
          </div>

          {row.result.tags.length > 0 && (
            <div className="ml-9 flex flex-wrap gap-1.5">
              {row.result.tags.map((tag) => (
                <span key={tag} className="px-2 py-0.5 text-xs rounded-full bg-slate-50 text-slate-400 border border-slate-100">
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

function CompetitorsTab({ result }: { result: ScanResponse }) {
  const { visibilitySummary: vs, positioningThemes: pt } = result;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {vs.topCompetitors.map((comp, i) => (
          <div
            key={comp.name}
            className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white font-bold text-sm">
                {i + 1}
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900">{comp.name}</p>
                <p className="text-xs text-slate-400">Appears in {comp.mentionCount} quer{comp.mentionCount === 1 ? "y" : "ies"}</p>
              </div>
            </div>
            <div className="pt-2 border-t border-slate-50">
              <p className="text-xs font-medium text-slate-500 mb-1.5">Common context</p>
              <div className="flex flex-wrap gap-1">
                {result.queries
                  .filter((q) =>
                    q.result.recommendedBrands
                      .map((b) => b.toLowerCase())
                      .includes(comp.name.toLowerCase())
                  )
                  .flatMap((q) => q.result.tags)
                  .filter((v, idx, arr) => arr.indexOf(v) === idx)
                  .slice(0, 5)
                  .map((tag) => (
                    <span key={tag} className="px-2 py-0.5 text-xs rounded-full bg-slate-100 text-slate-500">
                      #{tag}
                    </span>
                  ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-indigo-500" />
            <p className="text-xs font-semibold text-slate-700 uppercase tracking-wide">Your Positioning</p>
          </div>
          <ul className="space-y-2">
            {pt.brandThemes.map((theme, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-slate-700">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 mt-1.5 flex-shrink-0" />
                {theme}
              </li>
            ))}
          </ul>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-rose-400" />
            <p className="text-xs font-semibold text-slate-700 uppercase tracking-wide">Competitor Positioning</p>
          </div>
          <ul className="space-y-2">
            {pt.competitorThemes.map((theme, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-slate-700">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-300 mt-1.5 flex-shrink-0" />
                {theme}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

function PlaybookTab({ result }: { result: ScanResponse }) {
  const { playbook } = result;

  function copyPlaybook() {
    const sections = [
      { title: "## Quick Wins", items: playbook.quickWins },
      { title: "## Content & Schema Moves", items: playbook.contentAndSchema },
      { title: "## Authority & PR Plays", items: playbook.authorityAndPR },
    ];

    const md = sections
      .map(({ title, items }) => {
        const itemsMd = items
          .map(
            (item) =>
              `### ${item.title}\n**Impact:** ${item.impact} | **Category:** ${item.category}\n\n${item.description}\n\n**Addresses:** ${item.addresses.join(", ")}`
          )
          .join("\n\n");
        return `${title}\n\n${itemsMd}`;
      })
      .join("\n\n---\n\n");

    const full = `# GEO/AIO Playbook — ${result.brand.name}\n\n${md}`;
    navigator.clipboard.writeText(full);
  }

  const sections = [
    {
      key: "quickWins",
      label: "Quick Wins",
      emoji: "⚡",
      items: playbook.quickWins,
      accent: "from-amber-400 to-orange-500",
    },
    {
      key: "contentAndSchema",
      label: "Content & Schema",
      emoji: "📄",
      items: playbook.contentAndSchema,
      accent: "from-indigo-500 to-violet-600",
    },
    {
      key: "authorityAndPR",
      label: "Authority & PR",
      emoji: "🔗",
      items: playbook.authorityAndPR,
      accent: "from-teal-400 to-emerald-600",
    },
  ] as const;

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={copyPlaybook}
          className="flex items-center gap-2 px-4 py-2 border border-slate-200 text-slate-700 bg-white hover:bg-slate-50 rounded-lg text-sm font-medium transition"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
          </svg>
          Copy Playbook
        </button>
      </div>

      {sections.map(({ label, emoji, items, accent }) => (
        <div key={label} className="space-y-3">
          <div className="flex items-center gap-3">
            <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${accent} flex items-center justify-center text-base`}>
              {emoji}
            </div>
            <h3 className="text-sm font-semibold text-slate-800">{label}</h3>
            <span className="text-xs text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">
              {items.length} items
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {items.map((item, i) => (
              <PlaybookItemCard key={i} item={item} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Main Component ──────────────────────────────────────────────────────────

type Tab = "overview" | "byquery" | "competitors" | "playbook";

const TABS: { id: Tab; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "byquery", label: "By Query" },
  { id: "competitors", label: "Competitors" },
  { id: "playbook", label: "GEO Playbook" },
];

type Props = {
  result: ScanResponse | null;
};

export default function ResultsTabs({ result }: Props) {
  const [activeTab, setActiveTab] = useState<Tab>("overview");

  if (!result) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-12 text-center space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-100 to-violet-100 flex items-center justify-center mx-auto">
          <svg className="w-8 h-8 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
        </div>
        <div>
          <p className="text-base font-semibold text-slate-700">No results yet</p>
          <p className="text-sm text-slate-400 mt-1">
            Run a scan to see AI visibility across your consumer queries.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
      {/* Tab bar */}
      <div className="flex items-center gap-1 p-3 border-b border-slate-100 bg-slate-50/50">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition ${
              activeTab === tab.id
                ? "bg-indigo-600 text-white shadow-sm"
                : "text-slate-500 hover:text-slate-700 hover:bg-slate-100"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="p-6">
        {activeTab === "overview" && <OverviewTab result={result} />}
        {activeTab === "byquery" && <ByQueryTab result={result} />}
        {activeTab === "competitors" && <CompetitorsTab result={result} />}
        {activeTab === "playbook" && <PlaybookTab result={result} />}
      </div>
    </div>
  );
}
