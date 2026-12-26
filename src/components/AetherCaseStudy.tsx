"use client";

import { useState } from "react";
import { ExternalLink, Play } from "lucide-react";

const WORKSPACE_SCREENS = [
  { id: "gm", label: "Global Markets", file: "media/aether/desktop/01_global_markets_1920x1080.webp" },
  { id: "pi", label: "Portfolio Intelligence", file: "media/aether/desktop/06_portfolio_intelligence_1920x1080.webp" },
  { id: "qr", label: "Quantitative Research", file: "media/aether/desktop/07_quantitative_research_1920x1080.webp" },
  { id: "rm", label: "Risk Management", file: "media/aether/desktop/08_risk_management_1920x1080.webp" },
  { id: "sm", label: "Sentinel Monitoring", file: "media/aether/desktop/09_sentinel_monitoring_1920x1080.webp" },
  { id: "es", label: "Esoptron Research", file: "media/aether/desktop/10_esoptron_research_1920x1080.webp" },
] as const;

const PIPELINE_STEPS = [
  { step: "Acquisition", detail: "Eurostat, ECB SDMX, FRED/ALFRED, World Bank, SEC EDGAR, OpenFIGI" },
  { step: "Validation", detail: "Pydantic contracts, normalizeApi.ts, zero-coercion missing guards" },
  { step: "Stockage", detail: "DuckDB (725,605 market bars) + SQLite integer-cent FIFO ledger" },
  { step: "Traitement", detail: "Decimal FX (GBX/JPY/KRW/EUR/USD), NAV/TWR/XIRR, VaR/CVaR" },
  { step: "Valorisation", detail: "Point-in-time marks, corporate actions, benchmark attribution" },
  { step: "Analyse", detail: "Deterministic tools + local MLX/Ollama Esoptron reasoning" },
  { step: "Interface", detail: "Next.js 16 (6 workspaces, 9 languages + RTL) & SwiftUI core" },
] as const;

export default function AetherCaseStudy({ lang }: { lang: "fr" | "en" }) {
  const [activeWs, setActiveWs] = useState(0);
  const [activePipe, setActivePipe] = useState(0);

  return (
    <section id="case-aether" className="space-y-8 rounded-3xl border border-[var(--border)] bg-[var(--surface-card)] p-6 sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[#2563EB]">
            Case Study 01 · Flagship (Tier A)
          </span>
          <h2 className="text-3xl font-bold">Aether Quant AI — V1.5.3</h2>
          <p className="max-w-2xl text-sm text-[var(--muted)]">
            {lang === "fr"
              ? "Captures authentiques issues d'une instance isolée de démonstration (données synthétiques). Aucun accès au backend personnel depuis ce portfolio."
              : "Authentic captures from an isolated demonstration instance (synthetic data). Zero connection to any personal backend."}
          </p>
        </div>
        <div className="flex flex-wrap gap-2 text-xs">
          <a
            href="https://github.com/sariel398/aether-quant-ai-showcase/releases/download/v1.5.3-showcase/AETHER_QUANT_AI_V1.5.3_OFFICIAL_SHOWCASE.mp4"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 rounded-xl bg-[#2563EB] px-4 py-2 font-semibold text-white"
          >
            <Play className="h-3.5 w-3.5" />
            {lang === "fr" ? "Vidéo officielle (1080p)" : "Official Video (1080p)"}
          </a>
          <a
            href="https://sariel398.github.io/aether-quant-ai-showcase/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 rounded-xl border border-[var(--border)] px-4 py-2 font-semibold"
          >
            GitHub Pages <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      {/* Interactive 3D-Perspective Device Frame */}
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {WORKSPACE_SCREENS.map((ws, idx) => (
            <button
              key={ws.id}
              type="button"
              onClick={() => setActiveWs(idx)}
              className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                activeWs === idx
                  ? "bg-[#2563EB] text-white"
                  : "border border-[var(--border)] text-[var(--muted)] hover:text-[var(--ink)]"
              }`}
            >
              {ws.label}
            </button>
          ))}
        </div>

        <div className="mx-auto max-w-4xl [perspective:1400px]">
          <div className="overflow-hidden rounded-2xl border-4 border-zinc-800 bg-zinc-950 shadow-2xl transition-transform duration-500 hover:[transform:rotateX(2deg)_rotateY(-2deg)]">
            <div className="flex items-center gap-1.5 border-b border-zinc-800 bg-zinc-900 px-3 py-2">
              <span className="h-2.5 w-2.5 rounded-full bg-red-500/80" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/80" />
              <span className="ml-2 font-mono text-[11px] text-zinc-400">
                {WORKSPACE_SCREENS[activeWs].label} · Authentic Isolated Demo Capture
              </span>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`${process.env.NEXT_PUBLIC_BASE_PATH || ""}/${WORKSPACE_SCREENS[activeWs].file}`}
              alt={WORKSPACE_SCREENS[activeWs].label}
              className="w-full object-cover"
            />
          </div>
        </div>
      </div>

      {/* Interactive 7-Stage Data Flow */}
      <div className="space-y-3 rounded-2xl border border-[var(--border)] bg-[var(--surface-elev)] p-4">
        <div className="font-mono text-xs uppercase tracking-wider text-[var(--muted)]">
          {lang === "fr" ? "Cheminement vérifié d'une donnée financière" : "Verified Data Pipeline Flow"}
        </div>
        <div className="flex flex-wrap gap-2">
          {PIPELINE_STEPS.map((st, idx) => (
            <button
              key={st.step}
              type="button"
              onClick={() => setActivePipe(idx)}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                activePipe === idx
                  ? "bg-[var(--ink)] text-[var(--bg)]"
                  : "border border-[var(--border)] text-[var(--muted)]"
              }`}
            >
              {idx + 1}. {st.step}
            </button>
          ))}
        </div>
        <p className="text-sm font-medium">{PIPELINE_STEPS[activePipe].detail}</p>
      </div>
    </section>
  );
}
