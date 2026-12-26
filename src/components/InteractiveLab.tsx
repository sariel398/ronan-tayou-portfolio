"use client";

import { useMemo, useState } from "react";
import { RotateCcw } from "lucide-react";
import {
  computePortfolioLab,
  SYNTHETIC_ASSETS,
} from "@/lib/labMath";

export default function InteractiveLab({ lang }: { lang: "fr" | "en" }) {
  const [weights, setWeights] = useState<number[]>([40, 25, 20, 15]);
  const [horizon, setHorizon] = useState<number>(12);
  const [seed, setSeed] = useState<number>(42);

  const result = useMemo(
    () => computePortfolioLab(weights, 3.0, horizon, seed),
    [weights, horizon, seed],
  );

  const maxY = Math.max(130, ...result.samplePaths.flat());
  const minY = Math.min(75, ...result.samplePaths.flat());

  return (
    <section id="lab" className="space-y-6 rounded-3xl border border-[var(--border)] bg-[var(--surface-card)] p-6 sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[#6D28D9]">
            Interactive Engineering Lab · Pedagogical Synthetic Data
          </span>
          <h2 className="text-3xl font-bold">
            {lang === "fr" ? "Explorateur Risque & Monte Carlo" : "Portfolio Risk & Monte Carlo Explorer"}
          </h2>
          <p className="mt-1 max-w-2xl text-xs text-[var(--muted)]">
            {lang === "fr"
              ? "Simulation pédagogique basée sur 4 classes d'actifs synthétiques (données fictives uniquement). VaR/CVaR paramétriques 95 % et trajectoires GBM déterministes."
              : "Pedagogical simulation over 4 synthetic asset classes (fictional assumptions only). Parametric 95% VaR/CVaR and seeded GBM paths."}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setWeights([40, 25, 20, 15]);
            setHorizon(12);
            setSeed(42);
          }}
          className="flex items-center gap-1.5 rounded-xl border border-[var(--border)] px-3 py-2 text-xs font-medium hover:bg-[var(--surface-elev)]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          {lang === "fr" ? "Réinitialiser" : "Reset"}
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-3 rounded-2xl border border-[var(--border)] bg-[var(--surface-elev)] p-5 lg:col-span-5">
          {SYNTHETIC_ASSETS.map((asset, idx) => (
            <label key={asset.symbol} className="block text-xs">
              <div className="flex justify-between font-medium">
                <span>{asset.name}</span>
                <span className="font-mono">{weights[idx]}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={weights[idx]}
                onChange={(e) => {
                  const next = [...weights];
                  next[idx] = Number(e.target.value);
                  setWeights(next);
                }}
                className="mt-1 w-full"
              />
            </label>
          ))}
          <label className="block border-t border-[var(--border)] pt-3 text-xs font-medium">
            <div className="flex justify-between">
              <span>{lang === "fr" ? "Horizon (mois)" : "Horizon (months)"}</span>
              <span className="font-mono">{horizon}m</span>
            </div>
            <input
              type="range"
              min={6}
              max={36}
              step={6}
              value={horizon}
              onChange={(e) => setHorizon(Number(e.target.value))}
              className="mt-1 w-full"
            />
          </label>
        </div>

        <div className="space-y-4 lg:col-span-7">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-elev)] p-3">
              <div className="text-[11px] text-[var(--muted)]">Return / Vol</div>
              <div className="font-mono text-sm font-bold">
                {result.expectedReturnPct}% / {result.volatilityPct}%
              </div>
            </div>
            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-elev)] p-3">
              <div className="text-[11px] text-[var(--muted)]">Sharpe (Rf=3%)</div>
              <div className="font-mono text-sm font-bold text-[#2563EB]">{result.sharpeRatio}</div>
            </div>
            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-elev)] p-3">
              <div className="text-[11px] text-[var(--muted)]">Param. VaR 95%</div>
              <div className="font-mono text-sm font-bold text-[#D94E28]">-{result.var95Pct}%</div>
            </div>
            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-elev)] p-3">
              <div className="text-[11px] text-[var(--muted)]">CVaR 95% / P50</div>
              <div className="font-mono text-sm font-bold">
                -{result.cvar95Pct}% · {result.monteCarloEndMedian}
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-elev)] p-4">
            <svg viewBox="0 0 600 200" className="h-44 w-full" role="img" aria-label="Monte Carlo sample paths">
              {result.samplePaths.map((path, pIdx) => {
                const pts = path
                  .map((val, mIdx) => {
                    const x = (mIdx / Math.max(1, path.length - 1)) * 580 + 10;
                    const y = 185 - ((val - minY) / Math.max(1, maxY - minY)) * 170;
                    return `${x.toFixed(1)},${y.toFixed(1)}`;
                  })
                  .join(" ");
                return (
                  <polyline
                    key={pIdx}
                    fill="none"
                    stroke={pIdx === 0 ? "#D94E28" : "#6D28D9"}
                    strokeOpacity={pIdx === 0 ? 0.95 : 0.35}
                    strokeWidth={pIdx === 0 ? 2.5 : 1.5}
                    points={pts}
                  />
                );
              })}
            </svg>
            <div className="mt-2 flex flex-wrap justify-between text-[11px] text-[var(--muted)]">
              <span>
                P10: {result.monteCarloEndP10} · Median: {result.monteCarloEndMedian} · P90: {result.monteCarloEndP90} (Base 100)
              </span>
              <a href="#case-aether" className="font-semibold text-[#6D28D9]">
                Aether Quant AI →
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
