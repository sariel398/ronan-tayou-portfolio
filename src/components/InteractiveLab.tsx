"use client";

import { useMemo, useState } from "react";
import { RotateCcw } from "lucide-react";
import {
  computeLeDomeElasticity,
  computeMultimodalFusion,
  computePortfolioLab,
  SYNTHETIC_ASSETS,
} from "@/lib/labMath";

export default function InteractiveLab({ lang }: { lang: "fr" | "en" }) {
  const [bench, setBench] = useState<"quant" | "multimodal" | "elasticity">("quant");
  const [weights, setWeights] = useState<number[]>([40, 25, 20, 15]);
  const [horizon, setHorizon] = useState<number>(12);
  const [seed, setSeed] = useState<number>(42);
  const [encoder, setEncoder] = useState<"CLIP ViT-L/14" | "SigLIP2 B/16">("CLIP ViT-L/14");
  const [priceDelta, setPriceDelta] = useState<number>(10);

  const result = useMemo(
    () => computePortfolioLab(weights, 3.0, horizon, seed),
    [weights, horizon, seed],
  );
  const fusion = useMemo(() => computeMultimodalFusion(encoder, 20), [encoder]);
  const dome = useMemo(() => computeLeDomeElasticity(priceDelta), [priceDelta]);

  const maxY = Math.max(130, ...result.samplePaths.flat());
  const minY = Math.min(75, ...result.samplePaths.flat());

  return (
    <section id="lab" className="hairline-t pt-20 sm:pt-28">
      <div className="reading-veil space-y-8 rounded-3xl px-5 py-6 sm:px-8 sm:py-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-3">
          <span className="font-mono-tech text-[11px] uppercase tracking-[0.22em] text-[var(--accent-align)]">
            05 · Interactive Research Lab · Deterministic Simulation
          </span>
          <h2 className="font-editorial text-4xl tracking-tight sm:text-6xl">
            {lang === "fr" ? "Banc d'expérimentation scientifique" : "Interactive Research Bench"}
          </h2>
          <p className="max-w-2xl text-sm leading-relaxed text-[var(--muted)]">
            {lang === "fr"
              ? "Expérimentez directement les modèles quantitatifs (VaR/CVaR & Monte Carlo), la fusion multimodale CLIP/SigLIP2 et l'élasticité tarifaire Le Dôme 100 % côté client."
              : "Experiment directly with quantitative risk (VaR/CVaR & Monte Carlo), CLIP/SigLIP2 multimodal fusion, and Le Dôme price elasticity 100% client-side."}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setWeights([40, 25, 20, 15]);
            setHorizon(12);
            setSeed(42);
            setPriceDelta(10);
          }}
          className="inline-flex items-center gap-1.5 rounded-full bg-[var(--surface-subtle)] px-4 py-2 font-mono-tech text-xs font-medium hover:opacity-80"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          {lang === "fr" ? "Réinitialiser" : "Reset"}
        </button>
      </div>

      {/* 3-Tab Research Bench Selector */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            ["quant", lang === "fr" ? "1. Risque & Monte Carlo" : "1. Risk & Monte Carlo"],
            ["multimodal", lang === "fr" ? "2. Fusion Multimodale" : "2. Multimodal Fusion"],
            ["elasticity", lang === "fr" ? "3. Élasticité Le Dôme" : "3. Le Dôme Elasticity"],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setBench(key)}
            className={`rounded-full px-4 py-2 font-mono-tech text-xs transition ${
              bench === key
                ? "bg-[var(--ink)] text-[var(--bg)]"
                : "bg-[var(--surface-subtle)] text-[var(--muted)] hover:text-[var(--ink)]"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {bench === "multimodal" && (
        <div className="grid gap-8 rounded-2xl border border-[var(--rule)] bg-[var(--surface-elev)] p-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <div className="font-mono-tech text-xs uppercase text-[var(--muted)]">
              {lang === "fr" ? "Encodeur visuel sélectionné" : "Selected Vision Encoder"}
            </div>
            <div className="flex flex-wrap gap-2">
              {(["CLIP ViT-L/14", "SigLIP2 B/16"] as const).map((enc) => (
                <button
                  key={enc}
                  type="button"
                  onClick={() => setEncoder(enc)}
                  className={`rounded-full px-4 py-2 font-mono-tech text-xs ${
                    encoder === enc ? "bg-[var(--accent-vision)] text-white" : "bg-[var(--surface-subtle)] text-[var(--muted)]"
                  }`}
                >
                  {enc}
                </button>
              ))}
            </div>
            <p className="text-xs leading-relaxed text-[var(--muted)]">
              {lang === "fr"
                ? "StandardScaler ajusté strictement sur X_train après détection OpenCV YuNet et extraction 20-D Depth Pro 2."
                : "Leak-free StandardScaler fit strictly on X_train after OpenCV YuNet detection and 20-D Depth Pro 2 extraction."}
            </p>
          </div>
          <div className="space-y-4 lg:col-span-7">
            <div className="grid grid-cols-3 gap-4 font-mono-tech text-xs">
              <div>
                <div className="text-[var(--muted)]">RGB Vector</div>
                <div className="mt-1 text-2xl font-bold">{fusion.rgbDim}-D</div>
              </div>
              <div>
                <div className="text-[var(--muted)]">Depth Pro 2</div>
                <div className="mt-1 text-2xl font-bold text-[var(--accent-vision)]">+{fusion.depthDim}-D</div>
              </div>
              <div>
                <div className="text-[var(--muted)]">Fused Output</div>
                <div className="mt-1 text-2xl font-bold text-[var(--accent-hero)]">{fusion.totalDim}-D</div>
              </div>
            </div>
            <div className="h-4 w-full overflow-hidden rounded-full bg-[var(--surface-subtle)]">
              <div
                className="flex h-full"
                style={{ width: "100%" }}
              >
                <div
                  className="h-full bg-[var(--accent-quant)]"
                  style={{ width: `${(fusion.rgbDim / fusion.totalDim) * 100}%` }}
                />
                <div
                  className="h-full bg-[var(--accent-vision)]"
                  style={{ width: `${(fusion.depthDim / fusion.totalDim) * 100}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {bench === "elasticity" && (
        <div className="grid gap-8 rounded-2xl border border-[var(--rule)] bg-[var(--surface-elev)] p-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-6">
            <label className="block font-mono-tech text-xs">
              {lang === "fr"
                ? `Variation tarifaire (${priceDelta >= 0 ? "+" : ""}${priceDelta}%)`
                : `Simulated Price Delta (${priceDelta >= 0 ? "+" : ""}${priceDelta}%)`}
              <input
                type="range"
                min={-20}
                max={25}
                step={5}
                value={priceDelta}
                onChange={(e) => setPriceDelta(Number(e.target.value))}
                className="mt-2 w-full accent-[#818CF8]"
              />
            </label>
            <p className="text-xs leading-relaxed text-[var(--muted)]">
              {lang === "fr"
                ? "Modèle temporel sans fuite à 3 mois calibré sur 92 événements (élasticité observée -0,11 pt/€)."
                : "Leak-free 3-month temporal model calibrated across 92 events (observed elasticity -0.11 pt/€)."}
            </p>
          </div>
          <div className="grid grid-cols-3 gap-4 font-mono-tech text-xs lg:col-span-6">
            <div>
              <div className="text-[var(--muted)]">Attendance Delta</div>
              <div className="mt-1 text-2xl font-bold text-[var(--accent-dome)]">
                {dome.projectedAttendanceChangePct > 0 ? "+" : ""}
                {dome.projectedAttendanceChangePct}%
              </div>
            </div>
            <div>
              <div className="text-[var(--muted)]">R² (3-Month)</div>
              <div className="mt-1 text-2xl font-bold">{dome.rSquared}</div>
            </div>
            <div>
              <div className="text-[var(--muted)]">MAE Reduction</div>
              <div className="mt-1 text-2xl font-bold text-[var(--accent-vision)]">-{dome.maeReductionPct}%</div>
            </div>
          </div>
        </div>
      )}

      {bench === "quant" && (
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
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
      )}
      </div>
    </section>
  );
}
