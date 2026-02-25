"use client";

import type { BrandState } from "@/lib/scanTypes";

const CATEGORIES: BrandState["category"][] = [
  "Beauty",
  "Skincare",
  "Haircare",
  "Body",
  "Wellness",
  "Other",
];

const REGION_OPTIONS = ["US", "UK/EU", "APAC", "LATAM", "MENA", "Global"];

const SURFACE_OPTIONS = [
  "Google AI Overviews",
  "ChatGPT",
  "Gemini",
  "Perplexity",
  "Other",
];

type Props = {
  brand: BrandState;
  onChange: (brand: BrandState) => void;
};

export default function BrandSetupCard({ brand, onChange }: Props) {
  function update<K extends keyof BrandState>(key: K, value: BrandState[K]) {
    onChange({ ...brand, [key]: value });
  }

  function toggleArrayItem(
    key: "regions" | "surfaces",
    item: string
  ) {
    const arr = brand[key];
    update(
      key,
      arr.includes(item) ? arr.filter((x) => x !== item) : [...arr, item]
    );
  }

  return (
    <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center flex-shrink-0">
          <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
          </svg>
        </div>
        <div>
          <h2 className="text-base font-semibold text-slate-900">Brand Setup</h2>
          <p className="text-xs text-slate-500">Configure the brand you want to analyze</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-slate-700 uppercase tracking-wide">
            Brand Name <span className="text-red-400">*</span>
          </label>
          <input
            type="text"
            placeholder="e.g. Tatcha, Drunk Elephant"
            value={brand.name}
            onChange={(e) => update("name", e.target.value)}
            className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent placeholder:text-slate-400 transition"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-slate-700 uppercase tracking-wide">
            Website
          </label>
          <input
            type="url"
            placeholder="https://brand.com"
            value={brand.website}
            onChange={(e) => update("website", e.target.value)}
            className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent placeholder:text-slate-400 transition"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-medium text-slate-700 uppercase tracking-wide">
          Category
        </label>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => update("category", cat)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition border ${
                brand.category === cat
                  ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                  : "bg-white text-slate-600 border-slate-200 hover:border-indigo-300 hover:text-indigo-600"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-medium text-slate-700 uppercase tracking-wide">
          Regions
        </label>
        <div className="flex flex-wrap gap-2">
          {REGION_OPTIONS.map((region) => (
            <button
              key={region}
              type="button"
              onClick={() => toggleArrayItem("regions", region)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition border ${
                brand.regions.includes(region)
                  ? "bg-emerald-500 text-white border-emerald-500 shadow-sm"
                  : "bg-white text-slate-600 border-slate-200 hover:border-emerald-300 hover:text-emerald-600"
              }`}
            >
              {region}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-medium text-slate-700 uppercase tracking-wide">
          AI Surfaces to Test
        </label>
        <div className="flex flex-wrap gap-2">
          {SURFACE_OPTIONS.map((surface) => (
            <button
              key={surface}
              type="button"
              onClick={() => toggleArrayItem("surfaces", surface)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition border ${
                brand.surfaces.includes(surface)
                  ? "bg-violet-500 text-white border-violet-500 shadow-sm"
                  : "bg-white text-slate-600 border-slate-200 hover:border-violet-300 hover:text-violet-600"
              }`}
            >
              {surface}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
