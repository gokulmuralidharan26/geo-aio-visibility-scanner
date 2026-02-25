"use client";

import { useState } from "react";
import type { BrandState, QueryItem, ScanResponse } from "@/lib/scanTypes";
import BrandSetupCard from "@/components/BrandSetupCard";
import QuerySetCard from "@/components/QuerySetCard";
import ResultsTabs from "@/components/ResultsTabs";

const DEFAULT_BRAND: BrandState = {
  name: "",
  website: "",
  category: "",
  regions: ["US"],
  surfaces: ["ChatGPT", "Google AI Overviews"],
};

function formatTimestamp(iso: string): string {
  return new Date(iso).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function Home() {
  const [brand, setBrand] = useState<BrandState>(DEFAULT_BRAND);
  const [queries, setQueries] = useState<QueryItem[]>([]);
  const [scanResult, setScanResult] = useState<ScanResponse | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastScanAt, setLastScanAt] = useState<string | null>(null);

  const canScan = !!brand.name.trim() && queries.length > 0 && !isScanning;

  async function runScan() {
    if (!canScan) return;
    setIsScanning(true);
    setError(null);

    try {
      const res = await fetch("/api/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          brand,
          queries: queries.map((q) => ({ text: q.text, intent: q.intent })),
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data?.detail ?? data?.error ?? `HTTP ${res.status}`);
      }

      const data: ScanResponse = await res.json();
      setScanResult(data);
      setLastScanAt(new Date().toISOString());
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Unknown error occurred.");
    } finally {
      setIsScanning(false);
    }
  }

  function exportReport() {
    if (!scanResult) return;
    const blob = new Blob([JSON.stringify(scanResult, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ai-visibility-${brand.name.toLowerCase().replace(/\s+/g, "-")}-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/30 to-slate-50">
      {/* Header */}
      <header className="sticky top-0 z-20 bg-white/90 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-6 py-3 flex items-center gap-4">
          {/* Logo + Title */}
          <div className="flex items-center gap-3 flex-shrink-0">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center shadow-sm">
              <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <div>
              <h1 className="text-sm font-bold text-slate-900 leading-tight">AI Visibility Scanner</h1>
              <p className="text-xs text-slate-400 leading-tight">GEO / AIO console</p>
            </div>
          </div>

          {/* Brand pill */}
          <div className="flex-1 flex justify-center">
            <span className="px-4 py-1.5 rounded-full bg-slate-100 border border-slate-200 text-sm font-medium text-slate-700 max-w-xs truncate">
              {brand.name || (
                <span className="text-slate-400 font-normal">No brand selected</span>
              )}
            </span>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3 flex-shrink-0">
            <span className="text-xs text-slate-400 hidden sm:block">
              {lastScanAt ? `Last scan: ${formatTimestamp(lastScanAt)}` : "Last scan: —"}
            </span>

            <button
              type="button"
              onClick={exportReport}
              disabled={!scanResult}
              className="flex items-center gap-1.5 px-3 py-2 border border-slate-200 text-slate-700 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed rounded-lg text-xs font-medium transition"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Export
            </button>

            <button
              type="button"
              onClick={runScan}
              disabled={!canScan}
              className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-lg text-sm font-medium transition shadow-sm"
            >
              {isScanning ? (
                <>
                  <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Scanning…
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                  Run AI Scan
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="max-w-6xl mx-auto px-6 py-8 space-y-6">
        {/* Error banner */}
        {error && (
          <div className="flex items-start gap-3 p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">
            <svg className="w-5 h-5 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div>
              <p className="font-medium">Scan failed</p>
              <p className="text-red-600 text-xs mt-0.5">{error}</p>
            </div>
            <button
              type="button"
              onClick={() => setError(null)}
              className="ml-auto flex-shrink-0 text-red-400 hover:text-red-600"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        )}

        {/* Setup grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <BrandSetupCard brand={brand} onChange={setBrand} />
          <QuerySetCard queries={queries} onChange={setQueries} />
        </div>

        {/* Scanning overlay card */}
        {isScanning && (
          <div className="bg-white border border-indigo-200 rounded-2xl shadow-sm p-8 text-center space-y-4">
            <div className="flex justify-center">
              <div className="relative w-16 h-16">
                <div className="absolute inset-0 rounded-full border-4 border-indigo-100" />
                <div className="absolute inset-0 rounded-full border-4 border-t-indigo-600 animate-spin" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <svg className="w-6 h-6 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
              </div>
            </div>
            <div>
              <p className="text-base font-semibold text-slate-800">Running AI Visibility Scan…</p>
              <p className="text-sm text-slate-400 mt-1">
                Simulating {queries.length} consumer quer{queries.length === 1 ? "y" : "ies"} across AI assistants
              </p>
            </div>
            <div className="flex justify-center gap-1">
              {Array.from({ length: 3 }).map((_, i) => (
                <div
                  key={i}
                  className="w-2 h-2 rounded-full bg-indigo-400 animate-bounce"
                  style={{ animationDelay: `${i * 0.15}s` }}
                />
              ))}
            </div>
          </div>
        )}

        {/* Results */}
        {!isScanning && (
          <ResultsTabs result={scanResult} />
        )}
      </main>
    </div>
  );
}
